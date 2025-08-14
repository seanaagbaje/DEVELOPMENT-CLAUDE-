import express from "express";
import applicationRoutes from "./applicationRoutes.js";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import adminRoutes from "./adminRoutes.js";
import consentRoutes from "./consentRoutes.js"; // NEW: Cookie consent routes

const router = express.Router();

// Application routes
router.use("/applications", applicationRoutes);

// Authentication routes (now includes refresh token)
router.use("/auth", authRoutes);

// User management routes (now includes notification preferences)
router.use("/users", userRoutes);

// Admin routes
router.use("/admin", adminRoutes);

// NEW: Cookie consent management routes
router.use("/consent", consentRoutes);

export default router;