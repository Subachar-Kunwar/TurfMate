import express from "express";
import cors from "cors";
import adminRoutes from "./src/routes/adminRoutes.js";
import gameRoutes from "./src/routes/gameRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import venueRoutes from "./src/routes/venueRoutes.js";
import { PUBLIC_UPLOADS_DIR } from "./src/config/paths.js";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import "dotenv/config";
import { initDb } from "./src/config/initDb.js";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/authRoutes.js"

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "TurfMate",
    version: "v1.0.0",
  });
});

// Serve public uploads (profile photos). File names are random and never
// reused, so browsers can safely cache them. "nosniff" stops browsers from
// guessing a different file type than the one we send.
app.use(
  "/uploads",
  express.static(PUBLIC_UPLOADS_DIR, {
    dotfiles: "deny",
    index: false,
    maxAge: "7d",
    immutable: true,
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  }),
);

app.use("/api/games", gameRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try{
    await initDb();
    app.listen(PORT, ()=>{
      console.log(`Server started at ${PORT}`)
    });
  }catch(error){
    console.error("Could not start the server: ", error.message);
    process.exit(1);
  }
}
start()
