import { Router } from "express";
import {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
} from "../controllers/gameController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

// Every games route requires a logged-in user.
router.use(protect);

// Read: any role.
router.get("/", getGames);
router.get("/:id", getGameById);

// Write: organizer or admin only (ownership is checked in the controller).
router.post("/", authorize("organizer", "admin"), createGame);
router.put("/:id", authorize("organizer", "admin"), updateGame);
router.delete("/:id", authorize("organizer", "admin"), deleteGame);

export default router;