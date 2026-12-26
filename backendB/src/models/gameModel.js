import pool from "../config/db.js";

// Creates the games table. The venue_id column links a game to a venue
// (optional; if the venue is deleted the game keeps its venue name).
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
  // Added later, so it is added to existing tables too.
  await pool.query(
    "ALTER TABLE games ADD COLUMN IF NOT EXISTS venue_id INTEGER REFERENCES venues(id) ON DELETE SET NULL",
  );
}

// Every game query returns the same columns. It is joined with users (the
// organizer's name) and venues (the venue photo), and it adds two numbers
// for the logged-in viewer: how many players are IN, and the viewer's own
// answer. The viewer's id is always parameter $1.
const SELECT_GAME = `
SELECT g.id, g.organizer_id, u.name AS organizer_name, g.title, g.venue, g.venue_id,
v.name AS venue_name, v.image_path AS venue_image_path,
to_char(g.game_date, 'YYYY-MM-DD') AS game_date,
to_char(g.game_time, 'HH24:MI') AS game_time,
g.max_players, g.cost_per_player::float AS cost_per_player,
g.status, g.notes, g.created_at, g.updated_at,
(SELECT COUNT(*)::int FROM confirmations c
WHERE c.game_id = g.id AND c.status = 'in') AS confirmed_count,
(SELECT c.status FROM confirmations c
WHERE c.game_id = g.id AND c.user_id = $1::int) AS my_status
FROM games g
JOIN users u ON u.id = g.organizer_id
LEFT JOIN venues v ON v.id = g.venue_id
`;

// Lists games, soonest first, with optional search, status and organizer filters.
export async function findAllGames({ search, status, organizerId, viewerId } = {}) {
  // $1 is the viewer; filters start at $2.
  const conditions = [];
  const values = [viewerId ?? null];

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

// Finds one game by id (undefined when it does not exist).
export async function findGameById(id, viewerId = null) {
  const result = await pool.query(`${SELECT_GAME} WHERE g.id = $2`, [
    viewerId,
    id,
  ]);
  return result.rows[0];
}

// Inserts a new game and returns it.
export async function createGame(organizerId, game) {
  const result = await pool.query(
    `INSERT INTO games
(organizer_id, title, venue, venue_id, game_date, game_time, max_players, cost_per_player, status, notes)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING id`,
    [
      organizerId,
      game.title,
      game.venue,
      game.venue_id,
      game.game_date,
      game.game_time,
      game.max_players,
      game.cost_per_player,
      game.status,
      game.notes,
    ],
  );
  return findGameById(result.rows[0].id, organizerId);
}

// Updates a game and returns it.
export async function updateGame(id, game, viewerId = null) {
  await pool.query(
    `UPDATE games SET title = $1, venue = $2, venue_id = $3, game_date = $4, game_time = $5,
max_players = $6, cost_per_player = $7, status = $8, notes = $9, updated_at = NOW()
WHERE id = $10`,
    [
      game.title,
      game.venue,
      game.venue_id,
      game.game_date,
      game.game_time,
      game.max_players,
      game.cost_per_player,
      game.status,
      game.notes,
      id,
    ],
  );
  return findGameById(id, viewerId);
}

// Deletes a game (its confirmations go with it). True if a row was removed.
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