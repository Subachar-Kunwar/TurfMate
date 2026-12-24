import path from "node:path";
import { fileURLToPath } from "node:url";

// Folder that contains this file; used to build absolute paths that work
// no matter which folder the server is started from.
const currentDir = path.dirname(fileURLToPath(import.meta.url));

// The backendB folder (two levels above src/config).
export const BACKEND_ROOT = path.resolve(currentDir, "..", "..");

// Every uploaded file lives under this folder. It is ignored by git.
export const UPLOADS_ROOT = path.join(BACKEND_ROOT, "uploads");

// Public files (profile photos, venue photos). Only this folder is served
// to the browser, so anything private must never be stored inside it.
export const PUBLIC_UPLOADS_DIR = path.join(UPLOADS_ROOT, "public");

// Folder for profile photos.
export const AVATARS_DIR = path.join(PUBLIC_UPLOADS_DIR, "avatars");

// Folder for venue photos (uploaded by admins, shown to everyone).
export const VENUES_DIR = path.join(PUBLIC_UPLOADS_DIR, "venues");
