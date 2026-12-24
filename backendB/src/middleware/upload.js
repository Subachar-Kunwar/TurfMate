import crypto from "node:crypto";
import fs from "node:fs";
import multer from "multer";
import { AVATARS_DIR, VENUES_DIR } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";

// Largest profile photo and venue photo we accept.
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const VENUE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

// Image types we accept, mapped to the file extension we save them with.
const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// First line of defence: reject files whose declared type is not an image.
// (The real content is checked again by checkImageSignature.)
function imageFileFilter(req, file, callback) {
  if (!ALLOWED_IMAGE_TYPES[file.mimetype]) {
    return callback(new AppError("Only JPG, PNG or WebP images are allowed", 400));
  }
  callback(null, true);
}

// Builds an Express middleware that accepts ONE image in the form field
// `fieldName`, saves it in `directory` under a random name, and turns
// multer errors into normal 400 responses.
function createImageUpload({ directory, fieldName, maxBytes }) {
  // Make sure the folder exists before the first upload.
  fs.mkdirSync(directory, { recursive: true });

  // Save files on disk with a random name. We never reuse the name the user
  // sent, so nobody can overwrite another file or smuggle in a path.
  const storage = multer.diskStorage({
    destination: (req, file, callback) => callback(null, directory),
    filename: (req, file, callback) => {
      const extension = ALLOWED_IMAGE_TYPES[file.mimetype];
      callback(null, `${crypto.randomUUID()}${extension}`);
    },
  });

  const upload = multer({
    storage,
    fileFilter: imageFileFilter,
    limits: { fileSize: maxBytes, files: 1 },
  }).single(fieldName);

  const maxMegabytes = Math.round(maxBytes / (1024 * 1024));

  return (req, res, next) => {
    upload(req, res, (error) => {
      if (!error) {
        return next();
      }

      if (error instanceof multer.MulterError) {
        const message =
          error.code === "LIMIT_FILE_SIZE"
            ? `Image is too large. The maximum size is ${maxMegabytes} MB`
            : `Upload failed. Send one image in the '${fieldName}' field`;
        return next(new AppError(message, 400));
      }

      next(error);
    });
  };
}

// Profile photo upload: field "avatar", up to 2 MB.
export const uploadAvatar = createImageUpload({
  directory: AVATARS_DIR,
  fieldName: "avatar",
  maxBytes: AVATAR_MAX_BYTES,
});

// Venue photo upload: field "image", up to 5 MB.
export const uploadVenueImage = createImageUpload({
  directory: VENUES_DIR,
  fieldName: "image",
  maxBytes: VENUE_IMAGE_MAX_BYTES,
});
