import fs from "node:fs/promises";
import { AppError } from "../utils/AppError.js";

// Reads the first bytes of the saved file and checks they really belong
// to a JPEG, PNG or WebP image. The browser-sent file type can be faked,
// but the first bytes of the file cannot.
function looksLikeImage(bytes) {
  // JPEG files start with FF D8 FF.
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

  // PNG files start with 89 50 4E 47 0D 0A 1A 0A.
  const pngStart = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const isPng = pngStart.every((value, index) => bytes[index] === value);

  // WebP files start with "RIFF", four size bytes, then "WEBP".
  const isWebp =
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP";

  return isJpeg || isPng || isWebp;
}

// Middleware that runs after multer has saved the file. If the file is
// missing or is not a real image, it is deleted and the request is rejected.
export async function checkImageSignature(req, res, next) {
  if (!req.file) {
    throw new AppError("No image uploaded. Send one image in the 'avatar' field", 400);
  }

  const handle = await fs.open(req.file.path, "r");
  let header;
  try {
    // Only the first 12 bytes are needed to identify the type.
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);
    header = buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }

  if (!looksLikeImage(header)) {
    // Remove the fake file so it does not stay on disk.
    await fs.unlink(req.file.path).catch(() => {});
    throw new AppError("The file content is not a valid JPG, PNG or WebP image", 400);
  }

  next();
}
