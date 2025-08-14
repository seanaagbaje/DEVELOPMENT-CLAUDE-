import express from "express";
import {
  getUserProfile,
  updateUserProfile,
  updateUserFormData,
  uploadProfilePhoto,
  markApplicationCompleted,
  updateApplicationStatus,
  forgotPassword,
  resetPassword,
  planRequestWebhook,
  markPlanAsDelivered, // ADD THIS NEW IMPORT
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadSinglePhoto } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ===========================
// PROFILE MANAGEMENT ROUTES
// ===========================

// Get user profile
router.get("/profile", protect, getUserProfile);

// Update user profile (including notification settings)
router.put("/profile", protect, updateUserProfile);

// Upload profile photo with size limits
router.put("/profile/photo", protect, uploadSinglePhoto, uploadProfilePhoto);

// ===========================
// FORM DATA ROUTES
// ===========================

// Update user form data (for onboarding steps)
// This supports payment plan selection and other form data
router.put("/form-data", protect, updateUserFormData);

// ===========================
// APPLICATION MANAGEMENT ROUTES
// ===========================

// Mark application as completed (user action)
router.post("/:id/complete-application", protect, markApplicationCompleted);

// Update application status (admin action, but routed through user controller)
router.put("/:id/application-status", protect, updateApplicationStatus);

// ===========================
// PASSWORD MANAGEMENT ROUTES
// ===========================

// Request password reset (public route - no auth required)
router.post("/forgot-password", forgotPassword);

// Reset password with token (public route - no auth required)
router.put("/reset-password/:token", resetPassword);

// ===========================
// WEBHOOK ROUTES (if needed)
// ===========================

// Keep existing webhook for payment plan requests
router.post("/plan-request-webhook", planRequestWebhook);
router.post("/plan-delivered-webhook", markPlanAsDelivered);

// ===========================
// ADDITIONAL USER ROUTES
// ===========================

// NEW: Get notification preferences specifically
router.get("/notifications", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notificationSettings');
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({
      success: true,
      notificationSettings: user.notificationSettings,
      summary: user.notificationSummary
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// NEW: Update notification preferences specifically
router.put("/notifications", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    await user.updateNotificationPreferences(req.body);
    
    res.json({
      success: true,
      message: "Notification preferences updated successfully",
      notificationSettings: user.notificationSettings
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// NEW: Get user dashboard summary
router.get("/dashboard-summary", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('firstName lastName email applicationStatus isApplicationCompleted profilePhoto notificationSettings')
      .lean();
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get application if exists
    const Application = mongoose.model('Application');
    const application = await Application.findOne({ userId: req.user._id })
      .select('status completionPercentage submittedAt')
      .lean();

    res.json({
      success: true,
      user: {
        ...user,
        fullName: `${user.firstName} ${user.lastName}`
      },
      application: application || null,
      summary: {
        profileComplete: !!(user.firstName && user.lastName && user.email),
        applicationSubmitted: user.isApplicationCompleted,
        notificationsConfigured: Object.values(user.notificationSettings?.email || {}).some(Boolean)
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;
