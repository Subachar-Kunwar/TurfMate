import { PUBLIC_UPLOADS_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";
import { deleteStoredFile } from "../utils/files.js";
import { validateVenue } from "../utils/validator.js";
import {
  createVenue as createVenueRecord,
  deleteVenueById,
  findAllVenues,
  findVenueById,
  updateVenue as updateVenueRecord,
  updateVenueImage,
} from "../models/venueModel.js";

// Reads :id from the URL and makes sure it is a positive whole number.
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid venue id", 400);
  }
  return id;
}

// Cleans the request body into the exact values we store.
function normalizeVenue(body) {
  return {
    name: body.name.trim(),
    address: body.address.trim(),
    contact: body.contact?.trim() || null,
    price_per_hour: Number(body.price_per_hour ?? 0),
    amenities: body.amenities?.trim() || null,
  };
}

// Finds a venue or stops the request with a 404.
async function requireVenue(id) {
  const venue = await findVenueById(id);
  if (!venue) {
    throw new AppError("Venue not found", 404);
  }
  return venue;
}

// GET /api/venues?search=   - any logged-in role
export async function getVenues(req, res) {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const venues = await findAllVenues({ search: search || undefined });
  res.json({ venues });
}

// GET /api/venues/:id   - any logged-in role
export async function getVenueById(req, res) {
  const venue = await requireVenue(parseId(req.params.id));
  res.json({ venue });
}

// POST /api/venues   - admin only
export async function createVenue(req, res) {
  const error = validateVenue(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const venue = await createVenueRecord(req.user.id, normalizeVenue(req.body));
  res.status(201).json({ message: "Venue created successfully", venue });
}

// PUT /api/venues/:id   - admin only
export async function updateVenue(req, res) {
  const id = parseId(req.params.id);
  await requireVenue(id);

  const error = validateVenue(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const venue = await updateVenueRecord(id, normalizeVenue(req.body));
  res.json({ message: "Venue updated successfully", venue });
}

// DELETE /api/venues/:id   - admin only
// Removes the venue and its photo file.
export async function deleteVenue(req, res) {
  const id = parseId(req.params.id);
  await requireVenue(id);

  const deleted = await deleteVenueById(id);
  await deleteStoredFile(PUBLIC_UPLOADS_DIR, deleted.image_path);
  res.json({ message: "Venue deleted successfully" });
}

// PUT /api/venues/:id/image   - admin only
// Runs after uploadVenueImage and checkImageSignature, so req.file is a real
// image already on disk. We keep the venue's new path and delete the old photo.
export async function setVenueImage(req, res) {
  const id = parseId(req.params.id);
  const newPath = `venues/${req.file.filename}`;

  // The venue must exist; otherwise remove the file we just saved.
  const existing = await findVenueById(id);
  if (!existing) {
    await deleteStoredFile(PUBLIC_UPLOADS_DIR, newPath);
    throw new AppError("Venue not found", 404);
  }

  const venue = await updateVenueImage(id, newPath);
  await deleteStoredFile(PUBLIC_UPLOADS_DIR, existing.image_path);
  res.json({ message: "Venue photo updated", venue });
}

// DELETE /api/venues/:id/image   - admin only
export async function removeVenueImage(req, res) {
  const id = parseId(req.params.id);
  const existing = await requireVenue(id);
  if (!existing.image_path) {
    throw new AppError("This venue has no photo to remove", 404);
  }

  const venue = await updateVenueImage(id, null);
  await deleteStoredFile(PUBLIC_UPLOADS_DIR, existing.image_path);
  res.json({ message: "Venue photo removed", venue });
}
