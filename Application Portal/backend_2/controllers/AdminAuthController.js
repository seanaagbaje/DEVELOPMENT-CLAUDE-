import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendPasswordResetEmail } from "../utils/mailer.js";

// Login Admin
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find admin by email and role
    const admin = await User.findOne({
      email,
      role: { $in: ["admin", "super-admin", "support"] },
    });

    if (!admin) return res.status(401).json({ error: "Invalid credentials" });

    // Verify password
    const isMatch = await admin.matchPassword(password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      token,
      userId: admin._id,
      user: {
        _id: admin._id,
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- fORGOT PASSWORD FUNCTION ---
export const forgotPasswordAdmin = async (req, res) => {
  try {
    const { email } = req.body;
    const admin = await User.findOne({
      email,
      role: { $in: ["admin", "super-admin","support"] },
    });

    if (!admin) {
      // Security best practice: Don't reveal if the user exists or not.
      return res.status(200).json({
        message:
          "If an account with that email exists, a password reset link has been sent.",
      });
    }

    // Generate a reset token
    const resetToken = crypto.randomBytes(20).toString("hex");

    // Hash the token and set it on the user model
    admin.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set an expiration time (e.g., 15 minutes)
    admin.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    await admin.save({ validateBeforeSave: false });

    // Create the reset URL for the frontend
    const resetUrl = `${process.env.CLIENT_URL}/admin/reset-password/${resetToken}`;

    await sendPasswordResetEmail(admin.email, resetUrl);

    res.status(200).json({
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    // Clear the token fields if there was an error sending the email
    const admin = await User.findOne({ email: req.body.email });
    if (admin) {
      admin.resetPasswordToken = undefined;
      admin.resetPasswordExpire = undefined;
      await admin.save({ validateBeforeSave: false });
    }
    res.status(500).json({ error: "Email could not be sent." });
  }
};

// --- RESET PASSWORD FUNCTION ---
export const resetPasswordAdmin = async (req, res) => {
  try {
    // Get the hashed token from the URL params
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.resetToken)
      .digest("hex");

    const admin = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }, // Check if the token is not expired
    });

    if (!admin) {
      return res.status(400).json({ error: "Invalid or expired token." });
    }

    // Set the new password
    admin.password = req.body.password;
    // Clear the reset token fields
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpire = undefined;

    // The pre-save hook will hash the new password
    await admin.save();

    res.status(200).json({ message: "Password reset successful." });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ error: "Failed to reset password." });
  }
};