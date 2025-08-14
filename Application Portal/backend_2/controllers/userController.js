import crypto from "crypto";
import User from "../models/User.js";
import ConsentLog from "../models/ConsentLog.js";
import { sendPasswordResetEmail } from "../utils/mailer.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinary.js";

// Get user profile
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Ensure all fields are explicitly included, even if null/empty
    res.json({
      user: {
        _id: user._id,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
        email: user.email || null,
        phone: user.phone || null,
        address: user.address || {
          street: null,
          city: null,
          state: null,
          postalCode: null,
          country: null
        },
        profilePhoto: user.profilePhoto || null,
        isApplicationCompleted: user.isApplicationCompleted || false,
        applicationStatus: user.applicationStatus || null,
        selectedPaymentPlan: user.selectedPaymentPlan || "not_selected",
        notificationSettings: user.notificationSettings || {
          email: {
            marketing: false,
            updates: false,
            security: true
          },
          sms: {
            marketing: false,
            updates: false,
            security: false
          },
          push: {
            marketing: false,
            updates: false,
            security: false
          }
        },
        role: user.role || "user",
        createdAt: user.createdAt,
        profileComplete: user.profileComplete || false,
        formData: user.formData || {}
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update user fields
    const updateFields = {
      firstName: req.body.firstName || user.firstName,
      lastName: req.body.lastName || user.lastName,
      email: req.body.email || user.email,
      phone: req.body.phone || user.phone,
      address: req.body.address || user.address,
    };

    // NEW: Handle notification settings
    if (req.body.notificationSettings) {
      updateFields.notificationSettings = {
        ...user.notificationSettings,
        ...req.body.notificationSettings
      };

      // Set notification preferences cookie (if user has functional consent)
      const consentId = req.signedCookies.consentId;
      if (consentId) {
        try {
          const consent = await ConsentLog.findOne({ consentId });
          if (consent?.choices?.functional) {
            res.cookie('notification_prefs', JSON.stringify(updateFields.notificationSettings), {
              httpOnly: true,
              secure: process.env.COOKIE_SECURE === 'true',
              sameSite: 'Strict',
              maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
              signed: true
            });
            console.log(`📧 Notification preferences cookie set`);
          }
        } catch (consentError) {
          console.error('Error checking consent for notification preferences:', consentError);
        }
      }
    }

    Object.assign(user, updateFields);
    const updatedUser = await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        _id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        profilePhoto: updatedUser.profilePhoto,
        notificationSettings: updatedUser.notificationSettings,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update user form data (for onboarding steps)
export const updateUserFormData = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update formData with provided data
    user.formData = { ...user.formData, ...req.body };

    if (req.body.selectedPaymentPlan) {
       user.selectedPaymentPlan = req.body.selectedPaymentPlan;
    }

    const updatedUser = await user.save();

    // NEW: Set form session data cookie (if user has functional consent)
    const consentId = req.signedCookies.consentId;
    if (consentId) {
      try {
        const consent = await ConsentLog.findOne({ consentId });
        if (consent?.choices?.functional) {
          res.cookie('form_session', JSON.stringify({
            step: req.body.currentStep || 1,
            lastUpdated: new Date().toISOString(),
            paymentPlan: updatedUser.selectedPaymentPlan
          }), {
            httpOnly: true,
            secure: process.env.COOKIE_SECURE === 'true',
            sameSite: 'Strict',
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
            signed: true
          });
          console.log(`💾 Form session cookie set for step ${req.body.currentStep || 1}`);
        }
      } catch (consentError) {
        console.error('Error checking consent for form session:', consentError);
      }
    }

    res.json({
      message: "Form data updated successfully",
      formData: updatedUser.formData,
      selectedPaymentPlan: updatedUser.selectedPaymentPlan,
    });
  } catch (error) {
    console.error("Update form data error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Upload profile photo
export const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Delete old photo if exists
    if (user.profilePhoto) {
      try {
        // Extract public_id from the URL for Cloudinary
        const publicIdMatch = user.profilePhoto.match(/\/([^\/]+)\.[^.]+$/);
        if (publicIdMatch) {
          await deleteFromCloudinary(publicIdMatch[1]);
        }
      } catch (deleteError) {
        console.error("Error deleting old photo:", deleteError);
      }
    }

    // Upload new photo
    const result = await uploadToCloudinary(req.file.path);

    user.profilePhoto = result.secure_url;
    const updatedUser = await user.save();

    res.json({
      message: "Profile photo uploaded successfully",
      profilePhoto: updatedUser.profilePhoto,
    });
  } catch (error) {
    console.error("Profile photo upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Mark application as completed
export const markApplicationCompleted = async (req, res) => {
  try {
    const { id } = req.params;
    const { status = "In Review" } = req.body;

    // Verify the user is updating their own application or is an admin
    if (req.user._id.toString() !== id) {
      return res
        .status(403)
        .json({ error: "Not authorized to update this application" });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.isApplicationCompleted = true;
    user.applicationStatus = status;

    const updatedUser = await user.save();

    res.json({
      message: "Application marked as completed",
      isApplicationCompleted: updatedUser.isApplicationCompleted,
      applicationStatus: updatedUser.applicationStatus,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update application status
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ["In Review", "Accepted", "Waitlisted", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: "Invalid status. Must be one of: " + validStatuses.join(", "),
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.applicationStatus = status;

    const updatedUser = await user.save();

    res.json({
      message: "Application status updated successfully",
      applicationStatus: updatedUser.applicationStatus,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Forgot password - Generate reset token
export const forgotPassword = async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Request body is missing" });
  }
  if (!req.body.email) {
    return res.status(400).json({ error: "Email is required" });
  }
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: "No user found with that email" });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString("hex");

    // Set reset token with expiration (10 minutes)
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 mins

    await user.save();

    // Create reset URL
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    // Send email
    try {
      await sendPasswordResetEmail(user.email, resetUrl);
      res.json({ success: true, message: "Password reset email sent" });
    } catch (emailError) {
      console.error("Email send error:", emailError);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      res.status(500).json({ error: "Email could not be sent" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Reset password
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: "Password is required" });
    }

    // Find user by reset token and check expiration
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Mark plan as delivered
export const markPlanAsDelivered = async (req, res) => {
  try {
    const secret = req.header("x-webhook-secret");
    if (!secret || secret !== process.env.PLAN_WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { email, deliveredAt, planDetails } = req.body || {};
    if (!email) return res.status(400).json({ error: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Update formData with delivery information
    user.formData = {
      ...(user.formData || {}),
      tradeItPlanRequested: true,
      tradeItPlanRequestedAt: user.formData?.tradeItPlanRequestedAt || new Date(),
      tradeItPlanDelivered: true,
      tradeItPlanDeliveredAt: deliveredAt ? new Date(deliveredAt) : new Date(),
      tradeItPlanDetails: planDetails || null, // Optional: store plan details/link
    };

    await user.save();
    console.log(`📦 Plan delivery recorded for user: ${email}`);

    res.json({ 
      success: true, 
      message: "Plan delivery recorded",
      status: "delivered"
    });
  } catch (error) {
    console.error("Plan delivery webhook error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update your existing planRequestWebhook function to this:
export const planRequestWebhook = async (req, res) => {
  try {
    const secret = req.header("x-webhook-secret");
    if (!secret || secret !== process.env.PLAN_WEBHOOK_SECRET) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { email, requestedAt } = req.body || {};
    if (!email) return res.status(400).json({ error: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Store flag inside formData (no schema migration needed)
    user.formData = {
      ...(user.formData || {}),
      tradeItPlanRequested: true,
      tradeItPlanRequestedAt: requestedAt ? new Date(requestedAt) : new Date(),
      // Don't override delivery status if it already exists
      tradeItPlanDelivered: user.formData?.tradeItPlanDelivered || false,
    };

    await user.save();
    console.log(`✅ Plan request recorded for user: ${email}`);

    res.json({ 
      success: true, 
      message: "Plan request recorded",
      status: "requested"
    });
  } catch (error) {
    console.error("Plan request webhook error:", error);
    res.status(500).json({ error: error.message });
  }
};

