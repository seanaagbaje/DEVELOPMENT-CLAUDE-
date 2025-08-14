import Application from "../models/Application.js";
import User from "../models/User.js";
import ConsentLog from "../models/ConsentLog.js"; // NEW IMPORT
import { sendApplicationSubmittedEmail } from "../utils/emailService.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicIdFromUrl,
} from "../utils/cloudinary.js";

// Helper function to calculate completion time
const calculateCompletionTime = () => {
  // This could be more sophisticated - track actual time spent
  return Math.floor(Math.random() * 60) + 15; // Random 15-75 minutes for now
};

// Submit application for review
export const submitApplication = async (req, res) => {
  try {
    const userId = req.user._id;
    const application = await Application.findOne({ userId });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Validate dynamic form data instead of hardcoded sections
    const requiredCompletion = await application.checkRequiredCompletion();
    if (requiredCompletion.percentage < 100) {
      return res.status(400).json({
        message: "Application is not complete",
        completionPercentage: application.completionPercentage || 0,
        requiredSectionsComplete: false,
      });
    }

    // Proceed with submission
    application.status = "In Review";
    application.submittedAt = new Date();
    await application.save();

    // Update user status
    const user = await User.findById(userId);
    user.isApplicationCompleted = true;
    user.applicationStatus = "In Review";
    await user.save();

    // NEW: Set analytics cookie (if user has analytics consent)
    const consentId = req.signedCookies.consentId;
    if (consentId) {
      try {
        const consent = await ConsentLog.findOne({ consentId });
        if (consent?.choices?.analytics) {
          const analyticsData = {
            submittedAt: new Date().toISOString(),
            applicationId: application._id.toString(),
            completionTime: calculateCompletionTime(),
            sectionsCompleted: requiredCompletion.answered,
            totalSections: requiredCompletion.total
          };

          res.cookie('application_analytics', JSON.stringify(analyticsData), {
            httpOnly: true,
            secure: process.env.COOKIE_SECURE === 'true',
            sameSite: 'Strict',
            maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
            signed: true
          });
          console.log(`📊 Analytics cookie set for application submission`);
        }
      } catch (consentError) {
        console.error('Error checking consent for analytics:', consentError);
      }
    }

    // Send email after all database operations are successful
    if (user) {
      await sendApplicationSubmittedEmail(user.email, user.firstName);
    }

    res.status(200).json({
      message: "Application submitted successfully",
      application: {
        id: application._id,
        status: application.status,
        submittedAt: application.submittedAt,
        completionPercentage: application.completionPercentage || 0,
      },
    });
  } catch (error) {
    console.error("Submit application error:", error);
    res.status(500).json({
      message: "Failed to submit application",
      error: error.message,
    });
  }
};
// Get all applications (Admin only)
// In applicationController.js, update the getAllApplications function:

// controllers/applicationController.js
export const getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, includeVideo = false } = req.query;

    const query = status ? { status } : {};

    // ➊  Populate the *selectedPaymentPlan* normally.
    const applications = await Application.find(query)
      .populate(
        "userId",
        "firstName lastName email phone address selectedPaymentPlan",
      )
      // ➋  Keep lean (fast) …
      .lean()
      .limit(limit)
      .skip((page - 1) * limit);


    // ➌  Map results – *DON’T* call toObject()
    const apps = applications.map((app) => {
      // flatten
      app.user = app.userId;
      delete app.userId;

      // you can attach helper fields too
      app.completionPercentage = app.completionPercentage || 0;
      return app;
    });

    res.json({
      success: true,
      applications: apps,
      pagination: {
        currentPage: +page,
        totalPages: Math.ceil(
          (await Application.countDocuments(query)) / limit,
        ),
        totalApplications: await Application.countDocuments(query),
        hasNext: page * limit < (await Application.countDocuments(query)),
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    console.error("Get all applications error:", err);
    res.status(500).json({ message: "Failed to retrieve applications" });
  }
};

// Update application status (Admin only)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, adminNotes } = req.body;

    const validStatuses = [
      "Draft",
      "In Review",
      "Accepted",
      "Rejected",
      "Waitlisted",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    if (adminNotes) {
      application.adminNotes = adminNotes;
    }

    if (status !== "Draft") {
      application.reviewedAt = new Date();
    }

    await application.save();

    // Update user status
    const user = await User.findById(application.userId);
    user.applicationStatus = status;
    await user.save();

    res.status(200).json({
      message: "Application status updated successfully",
      application: {
        id: application._id,
        status: application.status,
        reviewedAt: application.reviewedAt,
        adminNotes: application.adminNotes,
      },
    });
  } catch (error) {
    console.error("Update application status error:", error);
    res.status(500).json({
      message: "Failed to update application status",
      error: error.message,
    });
  }
};

// Delete application (Admin only)
export const deleteApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    await application.deleteOne();

    // Optionally update user's application status if needed
    const user = await User.findById(application.userId);
    if (user) {
      user.isApplicationCompleted = false;
      user.applicationStatus = "Draft";
      await user.save();
    }

    res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Delete application error:", error);
    res.status(500).json({
      message: "Failed to delete application",
      error: error.message,
    });
  }
};

// Get application statistics (Admin only)
export const getApplicationStats = async (req, res) => {
  try {
    // Safe way to get stats
    let stats;
    if (typeof Application.getStats === "function") {
      stats = await Application.getStats();
    } else {
      // Fallback stats calculation
      const total = await Application.countDocuments();
      const inReview = await Application.countDocuments({
        status: "In Review",
      });
      const accepted = await Application.countDocuments({ status: "Accepted" });
      const rejected = await Application.countDocuments({ status: "Rejected" });

      stats = {
        total,
        inReview,
        accepted,
        rejected,
        draft: total - inReview - accepted - rejected,
      };
    }

    res.status(200).json(stats);
  } catch (error) {
    console.error("Get application stats error:", error);
    res.status(500).json({
      message: "Failed to retrieve application stats",
      error: error.message,
    });
  }
};

// Add this controller
export const ensureApplication = async (req, res) => {
  try {
    const { userId } = req.params;

    // Validate user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Try to find existing application
    let application = await Application.findOne({ userId });
    if (!application) {
      try {
        application = await Application.create({ userId });
      } catch (err) {
        // If duplicate key error, another request just created it
        if (err.code === 11000) {
          application = await Application.findOne({ userId });
        } else {
          throw err;
        }
      }
    }

    res.status(200).json({
      message: "Application ensured",
      applicationId: application._id,
    });
  } catch (error) {
    console.error("Ensure application error:", error);
    res.status(500).json({
      message: "Failed to ensure application",
      error: error.message,
    });
  }
};

// Upload video response for a dynamic form question
export const uploadApplicationVideo = async (req, res) => {
  try {
    const { questionId, applicationId } = req.body;
    const userId = req.user._id;

    if (!req.file) {
      return res.status(400).json({ message: "No video file uploaded." });
    }
    if (!questionId || !applicationId) {
      return res
        .status(400)
        .json({ message: "Question ID and Application ID are required." });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }
    if (application.userId.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized to upload to this application." });
    }

    // Delete old video from Cloudinary if it exists for this question
    const oldVideoUrl = application.dynamicFormData?.[questionId];
    if (oldVideoUrl) {
      const publicId = extractPublicIdFromUrl(oldVideoUrl);
      if (publicId) {
        await deleteFromCloudinary(publicId, "video");
      }
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer, {
      folder: "application_videos",
      resource_type: "video",
    });

    if (!application.dynamicFormData) {
      application.dynamicFormData = {};
    }
    application.dynamicFormData[questionId] = uploadResult.secure_url;
    application.markModified("dynamicFormData");
    await application.save();

    res.status(200).json({
      message: "Video uploaded successfully.",
      videoUrl: uploadResult.secure_url,
    });
  } catch (error) {
    console.error("Application video upload error:", error);
    res.status(500).json({ message: "Failed to upload video." });
  }
};

// Upload image response for a dynamic form question
export const uploadApplicationImage = async (req, res) => {
  try {
    const { questionId, applicationId } = req.body;
    const userId = req.user._id;

    if (!req.file) {
      return res.status(400).json({ message: "No image file uploaded." });
    }
    if (!questionId || !applicationId) {
      return res
        .status(400)
        .json({ message: "Question ID and Application ID are required." });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }
    if (application.userId.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized to upload to this application." });
    }

    // Delete old image if it exists
    const oldImageUrl = application.dynamicFormData?.[questionId];
    if (oldImageUrl) {
      const publicId = extractPublicIdFromUrl(oldImageUrl);
      if (publicId) {
        await deleteFromCloudinary(publicId, "image");
      }
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer, {
      folder: "application_images",
      resource_type: "image",
    });

    if (!application.dynamicFormData) {
      application.dynamicFormData = {};
    }
    application.dynamicFormData[questionId] = uploadResult.secure_url;
    application.markModified("dynamicFormData");
    await application.save();

    res.status(200).json({
      message: "Image uploaded successfully.",
      imageUrl: uploadResult.secure_url,
    });
  } catch (error) {
    console.error("Application image upload error:", error);
    res.status(500).json({ message: "Failed to upload image." });
  }
};




