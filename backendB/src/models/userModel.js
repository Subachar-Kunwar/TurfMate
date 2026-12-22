import pool from "../config/db.js";
export async function createUsersTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS users (
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(255) UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
role VARCHAR(20) NOT NULL DEFAULT 'player'
CHECK (role IN ('admin', 'organizer', 'player', 'substitute')),
created_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
  // Clean up any leftover roles from the class template before tightening the rule.
  await pool.query(`
UPDATE users SET role = 'player'
WHERE role NOT IN ('admin', 'organizer', 'player', 'substitute')
`);
  await pool.query(`
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users
ADD CONSTRAINT users_role_check
CHECK (role IN ('admin', 'organizer', 'player', 'substitute'))
`);
  // Profile photo: stores a path such as "avatars/<random>.png" (null = no photo yet).
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path VARCHAR(255)",
  );
}

// Columns that are safe to send to the browser (never the password hash).
const PUBLIC_COLUMNS = "id, name, email, role, avatar_path, created_at";
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}
export async function createUser(name, email, passwordHash, role) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
VALUES ($1, $2, $3, $4)
RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role],
  );
  return result.rows[0];
}

// Admin dashboard: newest users first (never returns password hashes).
export async function findAllUsers(limit = 50) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY created_at DESC, id DESC LIMIT $1`,
    [limit],
  );
  return result.rows;
}

// Admin dashboard: how many accounts exist per role.
export async function countUsersByRole() {
  const result = await pool.query(
    "SELECT role, COUNT(*)::int AS count FROM users GROUP BY role",
  );
  return result.rows;
}

// Saves (or clears, when null) the profile photo path of one user.
export async function updateAvatarPath(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id],
  );
  return result.rows[0];
}

// Changes the display name of one user.
export async function updateName(id, name) {
  const result = await pool.query(
    `UPDATE users SET name = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [name, id],
  );
  return result.rows[0];
}

// Returns the full row including the password hash. Only for password checks.
export async function findWithPasswordById(id) {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0];
}

// Stores a new password hash for one user.
export async function updatePasswordHash(id, passwordHash) {
  await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
    passwordHash,
    id,
  ]);
}
