import { Router } from "express";
import { getStats } from "../controllers/adminController.js";
import {
  createUserAsAdmin,
  deleteUserAsAdmin,
  getUser,
  listUsers,
  updateUserAsAdmin,
} from "../controllers/adminUserController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

// Everything under /api/admin is for admins only.
router.use(protect, authorize("admin"));

// Dashboard numbers.
router.get("/stats", getStats);

// Manage users: full CRUD.
router.get("/users", listUsers);
router.get("/users/:id", getUser);
router.post("/users", createUserAsAdmin);
router.patch("/users/:id", updateUserAsAdmin);
router.delete("/users/:id", deleteUserAsAdmin);

export default router;
