import express from "express";
import { adminProtect } from "../middleware/authMiddleware.js";
import {
  adminOrSuperAdmin,
  adminSupportOrSuperAdmin,
  superAdminOnly,
} from "../middleware/adminMiddleware.js";
import { uploadProfilePhotoMiddleware } from "../middleware/uploadMiddleware.js";

// Import controllers
import {
  getAdminStats,
  getRecentApplications,
  getDashboardAnalytics,
} from "../controllers/adminDashboardController.js";

import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserStatus,
  getUserStats,
} from "../controllers/adminUserController.js";

import {
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  deleteApplication,
  getApplicationStats,
  downloadApplicationsCSV,
} from "../controllers/adminApplicationController.js";

import {
  getAllAdmins,
  getAdminById,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  updateAdminRole,
  createSupportAccount,
  updateSupportAccount,
  deleteSupportAccount,
  getSupportAccounts,
  getSupportAccountById,
  getAuditLogs,
} from "../controllers/adminAdminController.js";

import {
  updateAdminProfile,
  uploadAdminProfilePhoto,
  changeAdminPassword,
  updateAdminSettings,
  getAdminProfile,
} from "../controllers/adminProfileController.js";

import {
  getFormStructure,
  createFormStep,
  updateFormStep,
  deleteFormStep,
  createFormQuestion,
  updateFormQuestion,
  deleteFormQuestion,
} from "../controllers/adminFormController.js";

import {
  loginAdmin,
  forgotPasswordAdmin,
  resetPasswordAdmin,
} from "../controllers/AdminAuthController.js";

const router = express.Router();

// Auth routes
router.post("/auth/login", loginAdmin);
router.post("/auth/forgot-password", forgotPasswordAdmin); // <-- Add this route
router.put("/auth/reset-password/:resetToken", resetPasswordAdmin); // <-- Add this route


router.post("/support", adminProtect, superAdminOnly, createSupportAccount);
router.put("/support/:supportId", adminProtect, superAdminOnly, updateSupportAccount);
router.delete("/support/:supportId", adminProtect, superAdminOnly, deleteSupportAccount);
router.get("/support", adminProtect, superAdminOnly, getSupportAccounts);
router.get("/support/:supportId", adminProtect, superAdminOnly, getSupportAccountById);


// Dashboard routes
router.get("/stats", adminProtect, adminOrSuperAdmin, getAdminStats);
router.get(
  "/applications/recent",
  adminProtect,
  adminOrSuperAdmin,
  getRecentApplications
);
router.get(
  "/analytics",
  adminProtect,
  adminOrSuperAdmin,
  getDashboardAnalytics
);

router.get("/audit-logs", adminProtect, superAdminOnly, getAuditLogs);

// User management routes
router.get("/users", adminProtect, adminOrSuperAdmin, getAllUsers);
router.get("/users/:userId", adminProtect, adminOrSuperAdmin, getUserById);
router.put("/users/:userId", adminProtect, adminOrSuperAdmin, updateUser);
router.delete("/users/:userId", adminProtect, adminOrSuperAdmin, deleteUser);
router.patch(
  "/users/:userId/status",
  adminProtect,
  adminSupportOrSuperAdmin,
  updateUserStatus,
);
router.get(
  "/users/:userId/stats",
  adminProtect,
  adminOrSuperAdmin,
  getUserStats
);

// Application management routes
router.get(
  "/applications",
  adminProtect,
  adminSupportOrSuperAdmin,
  getAllApplications
);
router.get(
  "/applications/:applicationId",
  adminProtect,
  adminSupportOrSuperAdmin,
  getApplicationById
);
router.patch(
  "/applications/:applicationId/status",
  adminProtect,
  adminSupportOrSuperAdmin,
  updateApplicationStatus
);
router.delete(
  "/applications/:applicationId",
  adminProtect,
  adminOrSuperAdmin,
  deleteApplication
);
router.get(
  "/applications/stats/overview",
  adminProtect,
  adminOrSuperAdmin,
  getApplicationStats
);

router.get("/applications/export/csv", adminProtect, superAdminOnly, downloadApplicationsCSV);

// Admin management routes
router.get("/admins", adminProtect, adminOrSuperAdmin, getAllAdmins);
router.post("/admins", adminProtect, superAdminOnly, createAdmin);
router.get("/admins/:adminId", adminProtect, adminOrSuperAdmin, getAdminById);
router.put("/admins/:adminId", adminProtect, adminOrSuperAdmin, updateAdmin);
router.delete("/admins/:adminId", adminProtect, superAdminOnly, deleteAdmin);
router.patch(
  "/admins/:adminId/role",
  adminProtect,
  superAdminOnly,
  updateAdminRole
);

// Admin profile routes
router.get("/profile", adminProtect, adminOrSuperAdmin, getAdminProfile);
router.put("/profile", adminProtect, adminOrSuperAdmin, updateAdminProfile);
router.put(
  "/profile/photo",
  adminProtect,
  adminOrSuperAdmin,
  uploadProfilePhotoMiddleware,
  uploadAdminProfilePhoto
);
router.post(
  "/change-password",
  adminProtect,
  adminOrSuperAdmin,
  changeAdminPassword
);
router.put("/settings", adminProtect, adminOrSuperAdmin, updateAdminSettings);

// Form builder routes
router.get(
  "/form-structure",
  adminProtect,
  adminOrSuperAdmin,
  getFormStructure
);
router.post("/form-steps", adminProtect, adminOrSuperAdmin, createFormStep);
router.put(
  "/form-steps/:stepId",
  adminProtect,
  adminOrSuperAdmin,
  updateFormStep
);
router.delete(
  "/form-steps/:stepId",
  adminProtect,
  adminOrSuperAdmin,
  deleteFormStep
);
router.post(
  "/form-questions",
  adminProtect,
  adminOrSuperAdmin,
  createFormQuestion
);
router.put(
  "/form-questions/:questionId",
  adminProtect,
  adminOrSuperAdmin,
  updateFormQuestion
);
router.delete(
  "/form-questions/:questionId",
  adminProtect,
  adminOrSuperAdmin,
  deleteFormQuestion
);

export default router;
