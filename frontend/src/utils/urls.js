// Builds the browser address of an uploaded file from the path stored in
// the database (for example "avatars/abc.png"). Returns an empty string
// when there is no file, so callers can fall back to initials or a picture.
export function uploadUrl(storedPath) {
  return storedPath ? `/uploads/${storedPath}` : ''
}
