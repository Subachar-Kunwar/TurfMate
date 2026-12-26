import { AppError } from "../utils/AppError.js";
import { validateGame, GAME_STATUSES } from "../utils/validator.js";
import { findVenueById } from "../models/venueModel.js";
import {
  createGame as createGameRecord,
  deleteGame as deleteGameRecord,
  findAllGames,
  findGameById,
  updateGame as updateGameRecord,
} from "../models/gameModel.js";

// Reads :id from the URL and makes sure it is a positive whole number.
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid game id", 400);
  }
  return id;
}

// Works out the venue of a game. If a venue from the venues list was chosen
// its name is copied into the game, so the name stays correct even if the
// venue is later deleted. Otherwise the typed venue name is used.
async function resolveVenue(body) {
  const hasVenueId = body.venue_id != null && body.venue_id !== "";
  if (!hasVenueId) {
    return { venue_id: null, venue: body.venue.trim() };
  }

  const venue = await findVenueById(Number(body.venue_id));
  if (!venue) {
    throw new AppError("The selected venue does not exist", 400);
  }
  return { venue_id: venue.id, venue: venue.name };
}

// Cleans the request body into the exact values we store.
async function normalizeGame(body) {
  const venue = await resolveVenue(body);
  return {
    title: body.title.trim(),
    ...venue,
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
// Each game also carries confirmed_count and the viewer's own my_status.
export async function getGames(req, res) {
  const { search, status, mine } = req.query;
  if (status && !GAME_STATUSES.includes(status)) {
    throw new AppError("Invalid status filter", 400);
  }
  const games = await findAllGames({
    search: typeof search === "string" ? search.trim() : undefined,
    status,
    organizerId: mine === "true" ? req.user.id : undefined,
    viewerId: req.user.id,
  });
  res.json({ games });
}

// READ (one) - every logged-in role
export async function getGameById(req, res) {
  const game = await findGameById(parseId(req.params.id), req.user.id);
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
  const game = await createGameRecord(req.user.id, await normalizeGame(req.body));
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
  const game = await updateGameRecord(
    id,
    await normalizeGame(req.body),
    req.user.id,
  );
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