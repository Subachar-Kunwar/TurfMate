import bcrypt from "bcryptjs";
import { PUBLIC_UPLOADS_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";
import { deleteStoredFile } from "../utils/files.js";
import {
  ALL_ROLES,
  validateAdminUserCreate,
  validateAdminUserUpdate,
} from "../utils/validator.js";
import {
  countAdmins,
  createUser,
  deleteUserById,
  findByEmail,
  findById,
  findUsers,
  updateUserByAdmin,
} from "../models/userModel.js";

// Reads :id from the URL and makes sure it is a positive whole number.
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  return id;
}

// GET /api/admin/users?search=&role=&limit=
// Lists users, newest first. Used by the Manage Users page and the
// "recent users" table on the admin dashboard.
export async function listUsers(req, res) {
  const { search, role } = req.query;
  if (role && !ALL_ROLES.includes(role)) {
    throw new AppError("Invalid role filter", 400);
  }
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 200);

  const users = await findUsers({
    search: typeof search === "string" ? search.trim() : undefined,
    role,
    limit,
  });
  res.json({ users });
}

// GET /api/admin/users/:id
// Returns one user, or 404 if there is none.
export async function getUser(req, res) {
  const user = await findById(parseId(req.params.id));
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ user });
}

// POST /api/admin/users
// Admin creates an account with any role. Email must be unused.
export async function createUserAsAdmin(req, res) {
  const error = validateAdminUserCreate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  if (await findByEmail(email)) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(
    req.body.name.trim(),
    email,
    passwordHash,
    req.body.role,
  );
  res.status(201).json({ message: "User created successfully", user });
}

// PATCH /api/admin/users/:id
// Admin changes a user's name and/or role. Two safeguards:
// - nobody can change their own role (so an admin cannot lock themselves out)
// - the last remaining admin can never be demoted
export async function updateUserAsAdmin(req, res) {
  const id = parseId(req.params.id);
  const error = validateAdminUserUpdate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const target = await findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }

  const { name, role } = req.body;
  const roleChanges = role !== undefined && role !== target.role;

  if (roleChanges && target.id === req.user.id) {
    throw new AppError("You cannot change your own role", 400);
  }
  if (roleChanges && target.role === "admin" && (await countAdmins()) <= 1) {
    throw new AppError("The last admin cannot be demoted", 400);
  }

  const user = await updateUserByAdmin(id, {
    name: name === undefined ? undefined : name.trim(),
    role,
  });
  res.json({ message: "User updated successfully", user });
}

// DELETE /api/admin/users/:id
// Admin deletes an account. Their games are deleted with them (database
// cascade) and their profile photo file is removed. Safeguards: you cannot
// delete yourself, and the last admin can never be deleted.
export async function deleteUserAsAdmin(req, res) {
  const id = parseId(req.params.id);

  const target = await findById(id);
  if (!target) {
    throw new AppError("User not found", 404);
  }
  if (target.id === req.user.id) {
    throw new AppError("You cannot delete your own account", 400);
  }
  if (target.role === "admin" && (await countAdmins()) <= 1) {
    throw new AppError("The last admin cannot be deleted", 400);
  }

  const deleted = await deleteUserById(id);
  await deleteStoredFile(PUBLIC_UPLOADS_DIR, deleted.avatar_path);

  res.json({ message: "User deleted successfully" });
}
