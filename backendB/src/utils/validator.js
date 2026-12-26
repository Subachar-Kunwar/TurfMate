const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

// Roles a person can pick when signing up (admins are created with `npm run seed:admin`).
export const REGISTER_ROLES = ["organizer", "player", "substitute"];
// Every role an admin may give to an account.
export const ALL_ROLES = [...REGISTER_ROLES, "admin"];
export const GAME_STATUSES = ["open", "closed", "completed", "cancelled"];

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  const role = body?.role ?? "player";
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (name.trim().length > 100) {
    return "Name must be at most 100 characters";
  }
  if (email.trim().length > 255 || !EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  if (typeof role !== "string" || !REGISTER_ROLES.includes(role)) {
    return "Role must be organizer, player, or substitute";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  return null;
}

function isRealDate(value) {
  if (typeof value !== "string" || !DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function validateGame(body, { isNew = false } = {}) {
  const game = body ?? {};

  if (typeof game.title !== "string" || game.title.trim().length < 3) {
    return "Title must be at least 3 characters";
  }
  if (game.title.trim().length > 120) {
    return "Title must be at most 120 characters";
  }
  // A game points at a venue from the venues list (venue_id) or has a
  // typed venue name. The typed name is only required without a venue_id.
  const hasVenueId = game.venue_id != null && game.venue_id !== "";
  if (hasVenueId) {
    const venueId = Number(game.venue_id);
    if (!Number.isInteger(venueId) || venueId < 1) {
      return "Venue is not valid";
    }
  } else {
    if (typeof game.venue !== "string" || game.venue.trim().length < 2) {
      return "Venue must be at least 2 characters";
    }
    if (game.venue.trim().length > 150) {
      return "Venue must be at most 150 characters";
    }
  }
  if (!isRealDate(game.game_date)) {
    return "Game date must be a valid date (YYYY-MM-DD)";
  }
  if (isNew) {
    const today = new Date().toLocaleDateString("en-CA");
    if (game.game_date < today) {
      return "Game date cannot be in the past";
    }
  }
  if (typeof game.game_time !== "string" || !TIME_REGEX.test(game.game_time)) {
    return "Game time must be a valid time (HH:MM)";
  }

  const maxPlayers = Number(game.max_players ?? 12);
  if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 30) {
    return "Max players must be a whole number between 2 and 30";
  }
  const cost = Number(game.cost_per_player ?? 0);
  if (!Number.isFinite(cost) || cost < 0 || cost > 100000) {
    return "Cost per player must be between 0 and 100000";
  }
  if (game.status !== undefined && !GAME_STATUSES.includes(game.status)) {
    return "Status must be open, closed, completed, or cancelled";
  }
  if (game.notes != null && (typeof game.notes !== "string" || game.notes.length > 500)) {
    return "Notes must be at most 500 characters";
  }
  return null;
}

// Checks the body of "update my profile" (only the name can change).
export function validateProfile(body) {
  const { name } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }
  if (name.trim().length > 100) {
    return "Name must be at most 100 characters";
  }
  return null;
}

// Checks the body of "change my password". The new password follows the
// same rules as registration and must differ from the current one.
export function validatePasswordChange(body) {
  const { currentPassword, newPassword } = body ?? {};
  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return "Current password and new password are required";
  }
  if (!currentPassword) {
    return "Current password is required";
  }
  if (newPassword.length < 8) {
    return "New password must be at least 8 characters";
  }
  if (newPassword.length > 72) {
    return "New password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    return "New password must contain at least one letter and one number";
  }
  if (newPassword === currentPassword) {
    return "New password must be different from the current password";
  }
  return null;
}

// Checks the body an admin sends to create a user (any role is allowed).
export function validateAdminUserCreate(body) {
  const { name, email, password, role } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Name must be between 2 and 100 characters";
  }
  if (email.trim().length > 255 || !EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (password.length < 8 || password.length > 72) {
    return "Password must be between 8 and 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  if (typeof role !== "string" || !ALL_ROLES.includes(role)) {
    return "Role must be admin, organizer, player, or substitute";
  }
  return null;
}

// Checks the body an admin sends to edit a user. At least one of name or
// role must be present.
export function validateAdminUserUpdate(body) {
  const { name, role } = body ?? {};
  if (name === undefined && role === undefined) {
    return "Send a name or a role to update";
  }
  if (
    name !== undefined &&
    (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100)
  ) {
    return "Name must be between 2 and 100 characters";
  }
  if (role !== undefined && (typeof role !== "string" || !ALL_ROLES.includes(role))) {
    return "Role must be admin, organizer, player, or substitute";
  }
  return null;
}

// Phone numbers: digits with optional + ( ) - and spaces, 7 to 20 characters.
const PHONE_REGEX = /^[0-9+()\-\s]{7,20}$/;

// Checks the body used to create or update a venue.
export function validateVenue(body) {
  const venue = body ?? {};
  if (typeof venue.name !== "string" || venue.name.trim().length < 2) {
    return "Venue name must be at least 2 characters";
  }
  if (venue.name.trim().length > 120) {
    return "Venue name must be at most 120 characters";
  }
  if (typeof venue.address !== "string" || venue.address.trim().length < 3) {
    return "Address must be at least 3 characters";
  }
  if (venue.address.trim().length > 200) {
    return "Address must be at most 200 characters";
  }
  if (
    venue.contact != null &&
    venue.contact !== "" &&
    (typeof venue.contact !== "string" || !PHONE_REGEX.test(venue.contact.trim()))
  ) {
    return "Contact must be a valid phone number";
  }
  const price = Number(venue.price_per_hour ?? 0);
  if (!Number.isFinite(price) || price < 0 || price > 100000) {
    return "Price per hour must be between 0 and 100000";
  }
  if (
    venue.amenities != null &&
    (typeof venue.amenities !== "string" || venue.amenities.length > 300)
  ) {
    return "Amenities must be at most 300 characters";
  }
  return null;
}

// Checks the body of "confirm IN or OUT": the status must be "in" or "out".
export function validateConfirmation(body) {
  const status = body?.status;
  if (status !== "in" && status !== "out") {
    return "Status must be 'in' or 'out'";
  }
  return null;
}