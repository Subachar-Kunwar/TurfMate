import { Router } from "express";
import {
  createVenue,
  deleteVenue,
  getVenueById,
  getVenues,
  removeVenueImage,
  setVenueImage,
  updateVenue,
} from "../controllers/venueController.js";
import { checkImageSignature } from "../middleware/checkFileSignature.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorize.js";
import { uploadVenueImage } from "../middleware/upload.js";

const router = Router();

// Every venue route needs a logged-in user.
router.use(protect);

// Read: any role.
router.get("/", getVenues);
router.get("/:id", getVenueById);

// Write: admin only.
router.post("/", authorize("admin"), createVenue);
router.put("/:id", authorize("admin"), updateVenue);
router.delete("/:id", authorize("admin"), deleteVenue);

// Venue photo: upload, check the real file content, then save.
router.put(
  "/:id/image",
  authorize("admin"),
  uploadVenueImage,
  checkImageSignature,
  setVenueImage,
);
router.delete("/:id/image", authorize("admin"), removeVenueImage);

export default router;
