import { Router } from "express";
import {
  changePassword,
  removeAvatar,
  setAvatar,
  updateProfile,
} from "../controllers/profileController.js";
import { checkImageSignature } from "../middleware/checkFileSignature.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/upload.js";

const router = Router();

// Every profile route needs a logged-in user (any role).
router.use(protect);

// Edit my details.
router.patch("/", updateProfile);
router.put("/password", changePassword);

// Profile photo: upload, check the real file content, then save.
router.put("/avatar", uploadAvatar, checkImageSignature, setAvatar);
router.delete("/avatar", removeAvatar);

export default router;
