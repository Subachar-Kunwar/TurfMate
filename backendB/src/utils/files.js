import fs from "node:fs/promises";
import path from "node:path";

// Deletes a stored file. `relativePath` is what we keep in the database
// (for example "avatars/abc.png") and `rootDir` is the folder it lives in.
// The path is resolved inside `rootDir`, and anything that would escape
// that folder is ignored (this blocks path traversal such as "../../.env").
export async function deleteStoredFile(rootDir, relativePath) {
  if (!relativePath) {
    return;
  }

  const root = path.resolve(rootDir);
  const target = path.resolve(root, relativePath);

  // Refuse to touch anything outside the upload folder.
  if (!target.startsWith(root + path.sep)) {
    return;
  }

  try {
    await fs.unlink(target);
  } catch (error) {
    // A file that is already gone is fine; any other problem is real.
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}
