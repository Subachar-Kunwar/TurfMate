import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createVenuesTable } from "../models/venueModel.js";
import { createGamesTable } from "../models/gameModel.js";
import { createConfirmationsTable } from "../models/confirmationModel.js";

// Creates the database and every table the app needs (safe to run each start).
// The order matters: a table must exist before another one points at it.
export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createVenuesTable();
  await createGamesTable();
  await createConfirmationsTable();
}