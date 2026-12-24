import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createGamesTable } from "../models/gameModel.js";
import { createVenuesTable } from "../models/venueModel.js";
export async function initDb() {
await ensureDatabase();
await testConnection();
await createUsersTable();
await createGamesTable();
await createVenuesTable();
}