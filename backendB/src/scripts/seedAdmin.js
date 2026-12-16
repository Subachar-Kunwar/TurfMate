import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { createUser, findByEmail } from "../models/userModel.js";

// Creates the first admin account (admins cannot self-register).
// Usage: npm run seed:admin
// Reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from .env
const name = process.env.ADMIN_NAME || "TurfMate Admin";
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

try {
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
  }
  await initDb();
  if (await findByEmail(email)) {
    console.log(`Admin ${email} already exists. Nothing to do.`);
  } else {
    await createUser(name, email, await bcrypt.hash(password, 10), "admin");
    console.log(`Admin ${email} created.`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}