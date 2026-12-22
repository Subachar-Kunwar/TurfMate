import crypto from "node:crypto";
import fs from "node:fs";
import multer from "multer";
import { AVATARS_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";

// Largest profile photo we accept: 2 MB.
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

// Image types we accept, mapped to the file extension we save them with.
const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// Make sure the avatar folder exists before the first upload.
fs.mkdirSync(AVATARS_DIR, { recursive: true });

// Save files on disk with a random name. We never reuse the name the user
// sent, so nobody can overwrite another file or smuggle in a path.
const avatarStorage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, AVATARS_DIR),
  filename: (req, file, callback) => {
    const extension = ALLOWED_IMAGE_TYPES[file.mimetype];
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

// First line of defence: reject files whose declared type is not an image.
// (The real content is checked again by checkImageSignature.)
function imageFileFilter(req, file, callback) {
  if (!ALLOWED_IMAGE_TYPES[file.mimetype]) {
    return callback(new AppError("Only JPG, PNG or WebP images are allowed", 400));
  }
  callback(null, true);
}

// Multer instance for one image sent in the form field named "avatar".
const avatarUpload = multer({
  storage: avatarStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: AVATAR_MAX_BYTES, files: 1 },
}).single("avatar");

// Express middleware: runs multer and turns its errors into normal
// 400 responses instead of server errors.
export function uploadAvatar(req, res, next) {
  avatarUpload(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Image is too large. The maximum size is 2 MB"
          : "Upload failed. Send one image in the 'avatar' field";
      return next(new AppError(message, 400));
    }

    next(error);
  });
}
