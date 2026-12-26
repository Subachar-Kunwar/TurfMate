import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

// Creates the confirmations table: one row per player per game saying
// whether they are IN or OUT. The UNIQUE rule means a player can only have
// one answer per game (changing it updates the same row).
export async function createConfirmationsTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS confirmations (
id SERIAL PRIMARY KEY,
game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
status VARCHAR(3) NOT NULL CHECK (status IN ('in', 'out')),
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
UNIQUE (game_id, user_id)
)
`);
}

// Saves (creates or changes) one player's answer for one game.
// It runs inside a transaction and locks the game row, so two players
// cannot both take the last free place at the same moment.
export async function saveConfirmation(gameId, userId, status) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock the game while we check and change the confirmations.
    const gameResult = await client.query(
      "SELECT id, status, max_players FROM games WHERE id = $1 FOR UPDATE",
      [gameId],
    );
    const game = gameResult.rows[0];
    if (!game) {
      throw new AppError("Game not found", 404);
    }
    if (game.status !== "open") {
      throw new AppError("This game is not open for confirmations", 400);
    }

    // Joining as IN is only allowed while there is a free place.
    if (status === "in") {
      const existing = await client.query(
        "SELECT status FROM confirmations WHERE game_id = $1 AND user_id = $2",
        [gameId, userId],
      );
      const alreadyIn = existing.rows[0]?.status === "in";
      if (!alreadyIn) {
        const count = await client.query(
          "SELECT COUNT(*)::int AS total FROM confirmations WHERE game_id = $1 AND status = 'in'",
          [gameId],
        );
        if (count.rows[0].total >= game.max_players) {
          throw new AppError("This game is full", 409);
        }
      }
    }

    // Create the row, or change the answer if one already exists.
    await client.query(
      `INSERT INTO confirmations (game_id, user_id, status)
VALUES ($1, $2, $3)
ON CONFLICT (game_id, user_id)
DO UPDATE SET status = EXCLUDED.status, updated_at = NOW()`,
      [gameId, userId, status],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Removes a player's answer. Returns true if there was one to remove.
export async function deleteConfirmation(gameId, userId) {
  const result = await pool.query(
    "DELETE FROM confirmations WHERE game_id = $1 AND user_id = $2",
    [gameId, userId],
  );
  return result.rowCount > 0;
}

// Everyone who answered for a game, with their name, role and photo.
// People who are IN come first, in the order they answered.
export async function findRoster(gameId) {
  const result = await pool.query(
    `SELECT c.user_id, c.status, c.updated_at, u.name, u.role, u.avatar_path
FROM confirmations c
JOIN users u ON u.id = c.user_id
WHERE c.game_id = $1
ORDER BY (c.status = 'in') DESC, c.updated_at ASC`,
    [gameId],
  );
  return result.rows;
}