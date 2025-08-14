import Application from "../models/Application.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  extractPublicIdFromUrl, // ✅ Use the utility function
} from "../utils/cloudinary.js";

// Upload video response for application question
export const uploadApplicationVideo = async (req, res) => {
  try {
    const { questionId, applicationId } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "No video file uploaded." });
    }

    if (!questionId || !applicationId) {
      return res
        .status(400)
        .json({ error: "Question ID and Application ID are required." });
    }

    // Find the application
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ error: "Application not found." });
    }

    // Check if user owns this application
    if (application.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ error: "Unauthorized access to application." });
    }

    // ✅ Simplified: Delete old video if it exists
    if (application.dynamicFormData?.[questionId]) {
      const oldVideoUrl = application.dynamicFormData[questionId];
      const publicId = extractPublicIdFromUrl(oldVideoUrl);
      if (publicId) {
        await deleteFromCloudinary(publicId, "video");
      }
    }

    // Convert buffer to Base64 Data URI for Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // ✅ Upload video with optimized compression settings
    const uploadResult = await uploadToCloudinary(dataURI, {
      folder: "application_videos",
      resource_type: "video",
      // Removed manual quality/format - handled automatically by utils
    });

    // Update application with video URL
    if (!application.dynamicFormData) {
      application.dynamicFormData = {};
    }
    application.dynamicFormData[questionId] = uploadResult.secure_url;

    // Mark the field as modified for nested objects
    application.markModified("dynamicFormData");
    await application.save();

    res.status(200).json({
      message: "Video uploaded successfully.",
      videoUrl: uploadResult.secure_url,
      size: `${(uploadResult.bytes / 1024 / 1024).toFixed(2)}MB`, // ✅ Added file size info
      questionId: questionId,
    });
  } catch (error) {
    console.error("Application video upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Upload image response for application question
export const uploadApplicationImage = async (req, res) => {
  try {
    const { questionId, applicationId } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "No image file uploaded." });
    }

    if (!questionId || !applicationId) {
      return res
        .status(400)
        .json({ error: "Question ID and Application ID are required." });
    }

    // Find the application
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ error: "Application not found." });
    }

    // Check if user owns this application
    if (application.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ error: "Unauthorized access to application." });
    }

    // ✅ Simplified: Delete old image if it exists
    if (application.dynamicFormData?.[questionId]) {
      const oldImageUrl = application.dynamicFormData[questionId];
      const publicId = extractPublicIdFromUrl(oldImageUrl);
      if (publicId) {
        await deleteFromCloudinary(publicId, "image");
      }
    }

    // Convert buffer to Base64 Data URI for Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // ✅ Upload image with optimized compression settings
    const uploadResult = await uploadToCloudinary(dataURI, {
      folder: "application_images",
      resource_type: "image",
      // Removed manual quality/format - handled automatically by utils
    });

    // Update application with image URL
    if (!application.dynamicFormData) {
      application.dynamicFormData = {};
    }
    application.dynamicFormData[questionId] = uploadResult.secure_url;

    // Mark the field as modified for nested objects
    application.markModified("dynamicFormData");
    await application.save();

    res.status(200).json({
      message: "Image uploaded successfully.",
      imageUrl: uploadResult.secure_url,
      size: `${(uploadResult.bytes / 1024).toFixed(0)}KB`, // ✅ Added file size info
      questionId: questionId,
    });
  } catch (error) {
    console.error("Application image upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Upload application profile photo (different from user profile photo)
export const uploadApplicationProfilePhoto = async (req, res) => {
  try {
    const { applicationId } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "No profile photo uploaded." });
    }

    if (!applicationId) {
      return res.status(400).json({ error: "Application ID is required." });
    }

    // Find the application
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ error: "Application not found." });
    }

    // Check if user owns this application
    if (application.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ error: "Unauthorized access to application." });
    }

    // ✅ Simplified: Delete old profile photo if it exists
    if (application.profilePhoto) {
      const publicId = extractPublicIdFromUrl(application.profilePhoto);
      if (publicId) {
        await deleteFromCloudinary(publicId, "image");
      }
    }

    // Convert buffer to Base64 Data URI for Cloudinary
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    // ✅ Upload profile photo with optimized compression settings
    const uploadResult = await uploadToCloudinary(dataURI, {
      folder: "application_profiles",
      resource_type: "image",
      // Removed manual quality/format - handled automatically by utils
    });

    // Update application with profile photo URL
    application.profilePhoto = uploadResult.secure_url;
    await application.save();

    res.status(200).json({
      message: "Application profile photo uploaded successfully.",
      profilePhoto: uploadResult.secure_url,
      size: `${(uploadResult.bytes / 1024).toFixed(0)}KB`, // ✅ Added file size info
    });
  } catch (error) {
    console.error("Application profile photo upload error:", error);
    res.status(500).json({ error: error.message });
  }
};