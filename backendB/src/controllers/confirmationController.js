import { AppError } from "../utils/AppError.js";
import { validateConfirmation } from "../utils/validator.js";
import {
  deleteConfirmation,
  findRoster,
  saveConfirmation,
} from "../models/confirmationModel.js";
import { findGameById } from "../models/gameModel.js";

// Reads :id from the URL and makes sure it is a positive whole number.
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid game id", 400);
  }
  return id;
}

// PUT /api/games/:id/confirmation   - player, substitute
// Body: { "status": "in" | "out" }. Creates the answer the first time and
// changes it afterwards. Returns the game with fresh counts.
export async function setMyConfirmation(req, res) {
  const gameId = parseId(req.params.id);
  const error = validateConfirmation(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  await saveConfirmation(gameId, req.user.id, req.body.status);

  const game = await findGameById(gameId, req.user.id);
  res.json({ message: "Your answer has been saved", game });
}

// DELETE /api/games/:id/confirmation   - player, substitute
// Withdraws the player's own answer (back to "not answered").
export async function withdrawMyConfirmation(req, res) {
  const gameId = parseId(req.params.id);

  const removed = await deleteConfirmation(gameId, req.user.id);
  if (!removed) {
    throw new AppError("You have not answered for this game", 404);
  }

  const game = await findGameById(gameId, req.user.id);
  res.json({ message: "Your answer has been withdrawn", game });
}

// GET /api/games/:id/roster   - any logged-in role
// Everyone can see who is IN. The game's organizer and admins also see who
// is OUT. Emails are never included.
export async function getRoster(req, res) {
  const gameId = parseId(req.params.id);
  const game = await findGameById(gameId, req.user.id);
  if (!game) {
    throw new AppError("Game not found", 404);
  }

  const canSeeAll =
    req.user.role === "admin" || game.organizer_id === req.user.id;

  const everyone = await findRoster(gameId);
  const roster = canSeeAll
    ? everyone
    : everyone.filter((entry) => entry.status === "in");

  res.json({
    roster,
    counts: {
      in: everyone.filter((entry) => entry.status === "in").length,
      out: canSeeAll
        ? everyone.filter((entry) => entry.status === "out").length
        : null,
    },
    max_players: game.max_players,
  });
}