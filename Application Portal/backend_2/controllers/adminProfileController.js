import User from "../models/User.js";
import bcrypt from "bcryptjs";

import {
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicIdFromUrl,
} from "../utils/cloudinary.js";

export const getAdminProfile = async (req, res) => {
  try {
    const admin = await User.findById(req.user._id).select("-password -__v"); // A simpler way to get all fields except password and version key

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.status(200).json({ admin: admin.toObject() });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to get profile", error: error.message });
  }
};

// Update admin profile
export const updateAdminProfile = async (req, res) => {
  try {
    const adminId = req.user._id;
    const { firstName, lastName, email, phone, bio } = req.body;

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await User.findOne({
        email,
        _id: { $ne: adminId },
      });

      if (existingUser) {
        return res.status(400).json({
          message: "Email is already taken by another user",
        });
      }
    }

    const admin = await User.findByIdAndUpdate(
      adminId,
      {
        firstName,
        lastName,
        email,
        phone,
        bio,
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      admin: admin.toObject(),
    });
  } catch (error) {
    console.error("Update admin profile error:", error);
    res.status(500).json({
      message: "Failed to update profile",
      error: error.message,
    });
  }
};

export const uploadAdminProfilePhoto = async (req, res) => {
  try {
    const adminId = req.user._id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    const admin = await User.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found." });
    }

    // If a photo already exists, delete it from Cloudinary first
    if (admin.profilePhoto) {
      const publicId = extractPublicIdFromUrl(admin.profilePhoto);
      if (publicId) {
        await deleteFromCloudinary(publicId, "image");
      }
    }

    // Convert buffer to Base64 Data URI for Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = "data:" + req.file.mimetype + ";base64," + b64;

    // Upload the new photo to Cloudinary
    const uploadResult = await uploadToCloudinary(dataURI, {
      folder: "admin_profiles", // Use a specific folder for admin photos
      resource_type: "image",
      transformation: [
        { width: 200, height: 200, crop: "fill", gravity: "face" },
      ],
    });

    // Update admin's profilePhoto URL
    admin.profilePhoto = uploadResult.secure_url;
    await admin.save();

    res.status(200).json({
      message: "Admin profile photo updated successfully.",
      profilePhoto: admin.profilePhoto,
    });
  } catch (error) {
    console.error("Admin profile photo upload error:", error);
    res.status(500).json({
      message: "Failed to upload profile photo",
      error: error.message,
    });
  }
};

// Change admin password
export const changeAdminPassword = async (req, res) => {
  try {
    const adminId = req.user._id;
    const { currentPassword, newPassword } = req.body;

    // Get admin with password
    const admin = await User.findById(adminId).select("+password"); // Select password to modify it
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // Verify current password
    const isCurrentPasswordValid = await admin.matchPassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    // Validate new password
    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
      });
    }

    // --- THIS IS THE FIX ---
    // Set the new password directly. The pre-save hook will handle the hashing.
    admin.password = newPassword;
    await admin.save(); // The pre-save hook will now correctly hash the plain-text newPassword

    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change admin password error:", error);
    res.status(500).json({
      message: "Failed to change password",
      error: error.message,
    });
  }
};

// Update admin settings
export const updateAdminSettings = async (req, res) => {
  try {
    const adminId = req.user._id;
    const settings = req.body;

    // Define allowed settings
    const allowedSettings = [
      "emailNotifications",
      "pushNotifications",
      "weeklyReports",
      "securityAlerts",
      "twoFactorAuth",
    ];

    // Filter settings to only allowed ones
    const filteredSettings = {};
    Object.keys(settings).forEach((key) => {
      if (allowedSettings.includes(key)) {
        filteredSettings[`settings.${key}`] = settings[key];
      }
    });

    const admin = await User.findByIdAndUpdate(
      adminId,
      { $set: filteredSettings },
      { new: true }
    ).select("-password");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    res.status(200).json({
      message: "Settings updated successfully",
      settings: admin.settings || {},
    });
  } catch (error) {
    console.error("Update admin settings error:", error);
    res.status(500).json({
      message: "Failed to update settings",
      error: error.message,
    });
  }
};
