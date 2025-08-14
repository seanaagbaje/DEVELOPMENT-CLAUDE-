import express from "express";
import {
  registerUser,
  loginUser,
  refreshToken, // NEW IMPORT for token refresh functionality
} from "../controllers/authController.js";

const router = express.Router();

// User authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// NEW: Token refresh route for cookie-based authentication
router.post("/refresh", refreshToken);

// Export the router
export default router;