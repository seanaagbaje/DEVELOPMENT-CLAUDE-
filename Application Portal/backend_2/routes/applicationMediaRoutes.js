import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  uploadSingleVideo,
  uploadSingleImage,
  uploadSinglePhoto,
} from "../middleware/uploadMiddleware.js";
import {
  uploadApplicationVideo,
  uploadApplicationImage,
  uploadApplicationProfilePhoto,
} from "../controllers/applicationMediaController.js";

const router = express.Router();

// Upload video response for application question
router.post(
  "/upload-video",
  protect,
  uploadSingleVideo,
  uploadApplicationVideo
);

// Upload image response for application question
router.post(
  "/upload-image",
  protect,
  uploadSingleImage,
  uploadApplicationImage
);

// Upload application profile photo
router.post(
  "/upload-profile-photo",
  protect,
  uploadSinglePhoto,
  uploadApplicationProfilePhoto
);

export default router;
