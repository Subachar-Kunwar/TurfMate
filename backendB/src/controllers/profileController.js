import bcrypt from "bcryptjs";
import { PUBLIC_UPLOADS_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";
import { deleteStoredFile } from "../utils/files.js";
import {
  validatePasswordChange,
  validateProfile,
} from "../utils/validator.js";
import {
  findWithPasswordById,
  updateAvatarPath,
  updateName,
  updatePasswordHash,
} from "../models/userModel.js";

// PUT /api/profile/avatar
// Runs after uploadAvatar and checkImageSignature, so req.file is a real
// image already saved on disk. We store its path and delete the old photo.
export async function setAvatar(req, res) {
  const previousPath = req.user.avatar_path;
  const newPath = `avatars/${req.file.filename}`;

  let user;
  try {
    user = await updateAvatarPath(req.user.id, newPath);
  } catch (error) {
    // The database save failed, so do not leave an unused file behind.
    await deleteStoredFile(PUBLIC_UPLOADS_DIR, newPath);
    throw error;
  }

  // Remove the replaced photo so old files do not pile up.
  await deleteStoredFile(PUBLIC_UPLOADS_DIR, previousPath);

  res.json({ message: "Profile photo updated", user });
}

// DELETE /api/profile/avatar
// Admins may remove their photo. Everyone else must keep one, so they can
// only replace it with a new upload.
export async function removeAvatar(req, res) {
  if (req.user.role !== "admin") {
    throw new AppError(
      "A profile photo is required. Upload a new one to replace it",
      400,
    );
  }
  if (!req.user.avatar_path) {
    throw new AppError("There is no profile photo to remove", 404);
  }

  const previousPath = req.user.avatar_path;
  const user = await updateAvatarPath(req.user.id, null);
  await deleteStoredFile(PUBLIC_UPLOADS_DIR, previousPath);

  res.json({ message: "Profile photo removed", user });
}

// PATCH /api/profile
// Lets a logged-in user change their own display name.
export async function updateProfile(req, res) {
  const error = validateProfile(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const user = await updateName(req.user.id, req.body.name.trim());
  res.json({ message: "Profile updated", user });
}

// PUT /api/profile/password
// Lets a logged-in user change their own password after proving they know
// the current one.
export async function changePassword(req, res) {
  const error = validatePasswordChange(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const account = await findWithPasswordById(req.user.id);
  const matches = await bcrypt.compare(
    req.body.currentPassword,
    account.password_hash,
  );
  if (!matches) {
    throw new AppError("Current password is incorrect", 400);
  }

  const newHash = await bcrypt.hash(req.body.newPassword, 10);
  await updatePasswordHash(req.user.id, newHash);

  res.json({ message: "Password changed successfully" });
}
