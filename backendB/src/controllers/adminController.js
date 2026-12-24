import { countGamesByStatus } from "../models/gameModel.js";
import { countUsersByRole } from "../models/userModel.js";

// Every role and game status, so the dashboard always gets every key.
const ROLES = ["admin", "organizer", "player", "substitute"];
const STATUSES = ["open", "closed", "completed", "cancelled"];

// Turns [{ key: "open", count: 2 }] into { open: 2, closed: 0, ... } so the
// frontend always receives every key, even when the count is zero.
function toCounts(rows, keyName, keys) {
  const counts = Object.fromEntries(keys.map((key) => [key, 0]));
  for (const row of rows) {
    counts[row[keyName]] = row.count;
  }
  return counts;
}

// GET /api/admin/stats - admin only
// Numbers for the admin dashboard: users per role and games per status.
export async function getStats(req, res) {
  const [userRows, gameRows] = await Promise.all([
    countUsersByRole(),
    countGamesByStatus(),
  ]);
  const users = toCounts(userRows, "role", ROLES);
  const games = toCounts(gameRows, "status", STATUSES);

  res.json({
    users: { total: Object.values(users).reduce((a, b) => a + b, 0), byRole: users },
    games: { total: Object.values(games).reduce((a, b) => a + b, 0), byStatus: games },
  });
}
