import { AppError } from "../utils/AppError.js";
import { validateGame, GAME_STATUSES } from "../utils/validator.js";
import {
  createGame as createGameRecord,
  deleteGame as deleteGameRecord,
  findAllGames,
  findGameById,
  updateGame as updateGameRecord,
} from "../models/gameModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid game id", 400);
  }
  return id;
}

function normalizeGame(body) {
  return {
    title: body.title.trim(),
    venue: body.venue.trim(),
    game_date: body.game_date,
    game_time: body.game_time,
    max_players: Number(body.max_players ?? 12),
    cost_per_player: Number(body.cost_per_player ?? 0),
    status: body.status ?? "open",
    notes: body.notes?.trim() || null,
  };
}

// Organizers may only change games they created; admins may change any game.
function assertCanModify(user, game) {
  if (user.role !== "admin" && game.organizer_id !== user.id) {
    throw new AppError("You can only modify games you created.", 403);
  }
}

// READ (list) - every logged-in role
export async function getGames(req, res) {
  const { search, status, mine } = req.query;
  if (status && !GAME_STATUSES.includes(status)) {
    throw new AppError("Invalid status filter", 400);
  }
  const games = await findAllGames({
    search: typeof search === "string" ? search.trim() : undefined,
    status,
    organizerId: mine === "true" ? req.user.id : undefined,
  });
  res.json({ games });
}

// READ (one) - every logged-in role
export async function getGameById(req, res) {
  const game = await findGameById(parseId(req.params.id));
  if (!game) {
    throw new AppError("Game not found", 404);
  }
  res.json({ game });
}

// CREATE - organizer, admin
export async function createGame(req, res) {
  const error = validateGame(req.body, { isNew: true });
  if (error) {
    throw new AppError(error, 400);
  }
  const game = await createGameRecord(req.user.id, normalizeGame(req.body));
  res.status(201).json({ message: "Game created successfully", game });
}

// UPDATE - organizer (own games), admin
export async function updateGame(req, res) {
  const id = parseId(req.params.id);
  const existing = await findGameById(id);
  if (!existing) {
    throw new AppError("Game not found", 404);
  }
  assertCanModify(req.user, existing);

  const error = validateGame(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const game = await updateGameRecord(id, normalizeGame(req.body));
  res.json({ message: "Game updated successfully", game });
}

// DELETE - organizer (own games), admin
export async function deleteGame(req, res) {
  const id = parseId(req.params.id);
  const existing = await findGameById(id);
  if (!existing) {
    throw new AppError("Game not found", 404);
  }
  assertCanModify(req.user, existing);

  await deleteGameRecord(id);
  res.json({ message: "Game deleted successfully" });
}