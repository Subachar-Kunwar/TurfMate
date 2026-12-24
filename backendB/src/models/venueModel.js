import pool from "../config/db.js";

// Creates the venues table (courts that games can be played at).
export async function createVenuesTable() {
  await pool.query(`
CREATE TABLE IF NOT EXISTS venues (
id SERIAL PRIMARY KEY,
name VARCHAR(120) NOT NULL,
address VARCHAR(200) NOT NULL,
contact VARCHAR(20),
price_per_hour NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price_per_hour >= 0),
amenities VARCHAR(300),
image_path VARCHAR(255),
created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
created_at TIMESTAMP NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP NOT NULL DEFAULT NOW()
)
`);
}

// Columns sent to the browser. The price is converted to a plain number.
const COLUMNS = `id, name, address, contact, price_per_hour::float AS price_per_hour,
amenities, image_path, created_at, updated_at`;

// Lists venues, newest first, with an optional search on name or address.
export async function findAllVenues({ search } = {}) {
  const values = [];
  let where = "";
  if (search) {
    values.push(`%${search}%`);
    where = "WHERE name ILIKE $1 OR address ILIKE $1";
  }
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM venues ${where} ORDER BY created_at DESC, id DESC`,
    values,
  );
  return result.rows;
}

// Finds one venue by id (undefined when it does not exist).
export async function findVenueById(id) {
  const result = await pool.query(`SELECT ${COLUMNS} FROM venues WHERE id = $1`, [
    id,
  ]);
  return result.rows[0];
}

// Inserts a new venue and returns it.
export async function createVenue(adminId, venue) {
  const result = await pool.query(
    `INSERT INTO venues (name, address, contact, price_per_hour, amenities, created_by)
VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
    [
      venue.name,
      venue.address,
      venue.contact,
      venue.price_per_hour,
      venue.amenities,
      adminId,
    ],
  );
  return result.rows[0];
}

// Updates the text details of a venue and returns it.
export async function updateVenue(id, venue) {
  const result = await pool.query(
    `UPDATE venues SET name = $1, address = $2, contact = $3, price_per_hour = $4,
amenities = $5, updated_at = NOW() WHERE id = $6 RETURNING ${COLUMNS}`,
    [
      venue.name,
      venue.address,
      venue.contact,
      venue.price_per_hour,
      venue.amenities,
      id,
    ],
  );
  return result.rows[0];
}

// Saves (or clears, when null) the photo path of a venue.
export async function updateVenueImage(id, imagePath) {
  const result = await pool.query(
    `UPDATE venues SET image_path = $1, updated_at = NOW() WHERE id = $2 RETURNING ${COLUMNS}`,
    [imagePath, id],
  );
  return result.rows[0];
}

// Deletes a venue and returns the deleted row (to clean up its photo).
export async function deleteVenueById(id) {
  const result = await pool.query(
    `DELETE FROM venues WHERE id = $1 RETURNING ${COLUMNS}`,
    [id],
  );
  return result.rows[0];
}
