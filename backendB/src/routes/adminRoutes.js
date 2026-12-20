import { Router } from "express";
import { getStats, getUsers } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

// Everything under /api/admin is for admins only.
router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/users", getUsers);

export default router;
