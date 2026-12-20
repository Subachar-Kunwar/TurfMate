import pool from "../config/db.js";

export async function createGamesTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS games (
id SERIAL PRIMARY KEY,
organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
title VARCHAR(120) NOT NULL,
venue VARCHAR(150) NOT NULL,
game_date DATE NOT NULL,
game_time TIME NOT NULL,
max_players INTEGER NOT NULL DEFAULT 12 CHECK (max_players BETWEEN 2 AND 30),
cost_per_player NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (cost_per_player >= 0),
status VARCHAR(20) NOT NULL DEFAULT 'open'
CHECK (status IN ('open', 'closed', 'completed', 'cancelled')),
notes TEXT,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

// Joined with users so the frontend can show who organises each game.
const SELECT_GAME = `
SELECT g.id, g.organizer_id, u.name AS organizer_name, g.title, g.venue,
to_char(g.game_date, 'YYYY-MM-DD') AS game_date,
to_char(g.game_time, 'HH24:MI') AS game_time,
g.max_players, g.cost_per_player::float AS cost_per_player,
g.status, g.notes, g.created_at, g.updated_at
FROM games g
JOIN users u ON u.id = g.organizer_id
`;

export async function findAllGames({ search, status, organizerId } = {}) {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(
      `(g.title ILIKE $${values.length} OR g.venue ILIKE $${values.length})`,
    );
  }
  if (status) {
    values.push(status);
    conditions.push(`g.status = $${values.length}`);
  }
  if (organizerId) {
    values.push(organizerId);
    conditions.push(`g.organizer_id = $${values.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `${SELECT_GAME} ${where} ORDER BY g.game_date ASC, g.game_time ASC`,
    values,
  );
  return result.rows;
}

export async function findGameById(id) {
  const result = await pool.query(`${SELECT_GAME} WHERE g.id = $1`, [id]);
  return result.rows[0];
}

export async function createGame(organizerId, game) {
  const result = await pool.query(
    `INSERT INTO games
(organizer_id, title, venue, game_date, game_time, max_players, cost_per_player, status, notes)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING id`,
    [
      organizerId,
      game.title,
      game.venue,
      game.game_date,
      game.game_time,
      game.max_players,
      game.cost_per_player,
      game.status,
      game.notes,
    ],
  );
  return findGameById(result.rows[0].id);
}

export async function updateGame(id, game) {
  await pool.query(
    `UPDATE games SET title = $1, venue = $2, game_date = $3, game_time = $4,
max_players = $5, cost_per_player = $6, status = $7, notes = $8, updated_at = NOW()
WHERE id = $9`,
    [
      game.title,
      game.venue,
      game.game_date,
      game.game_time,
      game.max_players,
      game.cost_per_player,
      game.status,
      game.notes,
      id,
    ],
  );
  return findGameById(id);
}

export async function deleteGame(id) {
  const result = await pool.query("DELETE FROM games WHERE id = $1", [id]);
  return result.rowCount > 0;
}

// Admin dashboard: how many games exist per status.
export async function countGamesByStatus() {
  const result = await pool.query(
    "SELECT status, COUNT(*)::int AS count FROM games GROUP BY status",
  );
  return result.rows;
}