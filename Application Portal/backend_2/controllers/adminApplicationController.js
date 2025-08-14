import Application from "../models/Application.js";
import User from "../models/User.js";
import mongoose from "mongoose";

import { sendApplicationStatusUpdateEmail } from "../utils/emailService.js";
import AuditLogs from "../models/AuditLogs.js";

// 1. Update getAllApplications function:
export const getAllApplications = async (req, res) => {
  try {
    console.log(
      "Admin user requesting applications:",
      req.user?._id,
      req.user?.role
    );

    const {
      page = 1,
      limit = 10,
      status = "",
      search = "",
      sortBy = "updatedAt",
      sortOrder = "desc",
    } = req.query;

    // Build query
    const query = {};

    // Add status filter
    if (status && status !== "all") {
      query.status = status;
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    console.log("Query:", query, "Sort:", sort);

    // Execute query with population and pagination
    let applications;
    try {
      applications = await Application.find(query)
        .populate({
          path: "userId",
          select: "firstName lastName email phone address selectedPaymentPlan", // ← ADD selectedPaymentPlan HERE
          options: { strictPopulate: false },
        })
        .sort(sort)
        .limit(Number.parseInt(limit))
        .skip((Number.parseInt(page) - 1) * Number.parseInt(limit))
        .lean();
    } catch (populateError) {
      console.error("Population error:", populateError);
      // Fallback: get applications without population
      applications = await Application.find(query)
        .sort(sort)
        .limit(Number.parseInt(limit))
        .skip((Number.parseInt(page) - 1) * Number.parseInt(limit))
        .lean();
    }

    console.log("Found applications:", applications.length);

    // Filter out applications with invalid data and handle search
    let filteredApplications = applications.filter((app) => {
      // Ensure application has required fields
      if (!app || !app._id) {
        console.warn("Skipping invalid application:", app);
        return false;
      }

      // If userId is not populated or missing, try to handle gracefully
      if (!app.userId) {
        console.warn("Application missing userId:", app._id);
        // Keep the application but with placeholder user data
        app.userId = {
          _id: null,
          firstName: "Unknown",
          lastName: "User",
          email: "unknown@example.com",
          phone: "",
          address: "",
          selectedPaymentPlan: "not_selected", // ← ADD default payment plan
        };
      }

      return true;
    });

    // Apply search filter if provided
    if (search && search.trim()) {
      const searchLower = search.toLowerCase().trim();
      filteredApplications = filteredApplications.filter((app) => {
        const user = app.userId || {};
        const firstName = user.firstName || "";
        const lastName = user.lastName || "";
        const email = user.email || "";

        return (
          firstName.toLowerCase().includes(searchLower) ||
          lastName.toLowerCase().includes(searchLower) ||
          email.toLowerCase().includes(searchLower)
        );
      });
    }

    // Get total count
    const total = await Application.countDocuments(query);

    // Format applications data with safe property access
    const formattedApplications = filteredApplications.map((app) => {
      try {
        // Calculate completion percentage safely
        let completionPercentage = 0;
        try {
          // Create a temporary Application instance to use the virtual
          const tempApp = new Application(app);
          completionPercentage = tempApp.completionPercentage || 0;
        } catch (virtualError) {
          console.warn(
            "Error calculating completion percentage:",
            virtualError
          );
          completionPercentage = 0;
        }

        return {
          _id: app._id,
          status: app.status || "Draft",
          completionPercentage,
          isComplete: completionPercentage >= 100,
          submittedAt: app.submittedAt,
          createdAt: app.createdAt,
          updatedAt: app.updatedAt,
          reviewedAt: app.reviewedAt,
          adminNotes: app.adminNotes || "",
          user: {
            _id: app.userId?._id || null,
            firstName: app.userId?.firstName || "Unknown",
            lastName: app.userId?.lastName || "User",
            email: app.userId?.email || "unknown@example.com",
            phone: app.userId?.phone || "",
            address: app.userId?.address || "",
            selectedPaymentPlan: app.userId?.selectedPaymentPlan || "not_selected", // ← ADD payment plan to response
          },
          sections: {
            warmUp: !!app.warmUp?.animalQuestion,
            commitment: !!app.commitment?.canCommit,
            purpose: !!app.purpose?.whyTrade,
            exclusivity: !!app.exclusivity?.preparedInvestment,
            optional: !!app.optional,
          },
        };
      } catch (formatError) {
        console.error("Error formatting application:", app._id, formatError);
        // Return a minimal safe version
        return {
          _id: app._id,
          status: app.status || "Draft",
          completionPercentage: 0,
          isComplete: false,
          submittedAt: app.submittedAt,
          createdAt: app.createdAt,
          updatedAt: app.updatedAt,
          reviewedAt: app.reviewedAt,
          adminNotes: app.adminNotes || "",
          user: {
            _id: null,
            firstName: "Unknown",
            lastName: "User",
            email: "unknown@example.com",
            phone: "",
            address: "",
            selectedPaymentPlan: "not_selected", // ← ADD default payment plan
          },
          sections: {
            warmUp: false,
            commitment: false,
            purpose: false,
            exclusivity: false,
            optional: false,
          },
        };
      }
    });

    console.log("Formatted applications:", formattedApplications.length);

    res.status(200).json({
      success: true,
      applications: formattedApplications,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / Number.parseInt(limit)),
        totalApplications: total,
        hasNext:
          Number.parseInt(page) < Math.ceil(total / Number.parseInt(limit)),
        hasPrev: Number.parseInt(page) > 1,
      },
    });
  } catch (error) {
    console.error("Get all applications error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve applications",
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
};

// 2. Also update getApplicationById function:
export const getApplicationById = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID format",
      });
    }

    const application = await Application.findById(applicationId)
      .populate({
        path: "userId",
        select: "firstName lastName email phone address selectedPaymentPlan", // ← ADD selectedPaymentPlan HERE
        options: { strictPopulate: false },
      })
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    // Handle missing user data
    if (!application.userId) {
      application.userId = {
        _id: null,
        firstName: "Unknown",
        lastName: "User",
        email: "unknown@example.com",
        phone: "",
        address: "",
        selectedPaymentPlan: "not_selected", // ← ADD default payment plan
      };
    }

    // Calculate completion percentage safely
    let completionPercentage = 0;
    let isComplete = false;
    try {
      const tempApp = new Application(application);
      completionPercentage = tempApp.completionPercentage || 0;
      isComplete = tempApp.isComplete() || false;
    } catch (virtualError) {
      console.warn(
        "Error calculating completion for application:",
        applicationId,
        virtualError
      );
    }

    // Format detailed application data
    const detailedApplication = {
      _id: application._id,
      status: application.status || "Draft",
      completionPercentage,
      isComplete,
      submittedAt: application.submittedAt,
      createdAt: application.createdAt,
      updatedAt: application.updatedAt,
      reviewedAt: application.reviewedAt,
      adminNotes: application.adminNotes || "",
      user: {
        _id: application.userId._id,
        firstName: application.userId.firstName,
        lastName: application.userId.lastName,
        email: application.userId.email,
        phone: application.userId.phone,
        address: application.userId.address,
        selectedPaymentPlan: application.userId.selectedPaymentPlan || "not_selected", // ← ADD payment plan to response
      },
      dynamicFormData: application.dynamicFormData || {},
      sections: {
        warmUp: {
          data: application.warmUp || {},
          isComplete: !!(
            application.warmUp?.animalQuestion &&
            application.warmUp?.accomplishment &&
            application.warmUp?.responseWhenLost
          ),
        },
        commitment: {
          data: application.commitment || {},
          isComplete: !!(
            application.commitment?.canCommit &&
            application.commitment?.incompleteCourses &&
            application.commitment?.finishedHardThing
          ),
        },
        purpose: {
          data: application.purpose || {},
          isComplete: !!(
            application.purpose?.whyTrade &&
            application.purpose?.lifeChange &&
            application.purpose?.doingFor &&
            application.purpose?.disciplineMeaning
          ),
        },
        exclusivity: {
          data: application.exclusivity || {},
          isComplete: !!(
            application.exclusivity?.preparedInvestment &&
            application.exclusivity?.strongCandidate &&
            application.exclusivity?.firstPerson
          ),
        },
        optional: {
          data: application.optional
            ? {
              ...application.optional,
              videoRecording: application.optional.videoRecording
                ? "[VIDEO_DATA_PRESENT]"
                : undefined,
            }
            : {},
          isComplete: true,
          videoInfo: application.optional
            ? {
              hasVideo: !!(
                application.optional.videoRecording ||
                application.optional.videoUrl
              ),
              hasRecording: !!application.optional.videoRecording,
              hasUrl: !!application.optional.videoUrl,
              metadata: application.videoMetadata || null,
            }
            : {
              hasVideo: false,
              hasRecording: false,
              hasUrl: false,
              metadata: null,
            },
        },
      },
    };

    res.status(200).json({
      success: true,
      ...detailedApplication,
    });
  } catch (error) {
    console.error("Get application by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve application",
      error: error.message,
    });
  }
};

// Update application status with admin notes
export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, adminNotes } = req.body;


    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid application ID format" });
    }

    const validStatuses = [
      "Draft",
      "In Review",
      "Accepted",
      "Rejected",
      "Waitlisted",
    ];
    if (!validStatuses.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status." });
    }

    // Populate user information to get their email and name
    const application = await Application.findById(applicationId).populate(
      "userId",
      "email firstName lastName",
    );
    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    const oldStatus = application.status;

    // Update application details
    application.status = status;
    if (adminNotes !== undefined) {
      application.adminNotes = adminNotes;
    }
    if (status !== "Draft") {
      application.reviewedAt = new Date();
    }
    await application.save();

    // Update the user's status field as well
    await User.findByIdAndUpdate(application.userId._id, {
      applicationStatus: status,
    });

    // --- SEND EMAIL NOTIFICATION IF STATUS HAS CHANGED ---
    // And ensure we have a user to send it to.


    if (req.user?.role === "support") {
      await AuditLogs.create({
        userId: req.user._id,
        userName: req.user.firstName + " " + (req.user.lastName || ""),
        action: status,
        applicationId: application._id,
        applicantName: (application.userId.firstName + " " + (application.userId.lastName || "")),
      });
    }
    if (application.userId && oldStatus !== status) {
      await sendApplicationStatusUpdateEmail(
        application.userId.email,
        application.userId.firstName,
        status,
        adminNotes
      );
    }

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      application: {
        _id: application._id,
        status: application.status,
        reviewedAt: application.reviewedAt,
        adminNotes: application.adminNotes,
      },
    });
  } catch (error) {
    console.error("Update application status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update application status",
      error: error.message,
    });
  }
};

// Delete application
// Update deleteApplication function
export const deleteApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID format",
      });
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    // Delete application
    await Application.findByIdAndDelete(applicationId);

    // Update user's application status if user exists
    if (
      application.userId &&
      mongoose.Types.ObjectId.isValid(application.userId)
    ) {
      try {
        await User.findByIdAndUpdate(application.userId, {
          $unset: { applicationStatus: 1 },
          $set: { isApplicationCompleted: false },
        });
      } catch (userUpdateError) {
        console.warn(
          "Failed to update user after application deletion:",
          userUpdateError
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error("Delete application error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete application",
      error: error.message,
    });
  }
};

// Get application statistics
export const getApplicationStats = async (req, res) => {
  try {
    // Status distribution
    const statusStats = await Application.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Completion statistics
    const completionStats = await Application.aggregate([
      {
        $group: {
          _id: null,
          totalApplications: { $sum: 1 },
          averageCompletion: { $avg: "$completionPercentage" },
          completedApplications: {
            $sum: {
              $cond: [{ $gte: ["$completionPercentage", 100] }, 1, 0],
            },
          },
        },
      },
    ]);

    // Monthly submission trends
    const monthlyStats = await Application.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const stats = {
      statusDistribution: statusStats,
      completion: completionStats[0] || {
        totalApplications: 0,
        averageCompletion: 0,
        completedApplications: 0,
      },
      monthlyTrends: monthlyStats,
    };

    res.status(200).json({
      success: true,
      ...stats,
    });
  } catch (error) {
    console.error("Get application stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve application statistics",
      error: error.message,
    });
  }
};


export const downloadApplicationsCSV = async (req, res) => {
  try {
    const applications = await Application.find({})
      .populate("userId", "firstName lastName email phone address selectedPaymentPlan")
      .lean(); // Keep lean for performance, but calculate completion manually

    if (!applications.length) {
      return res.status(404).json({ message: "No applications found" });
    }

    const escapeCSV = (value) => {
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (/^[=+\-@]/.test(str)) return `'${str}`;
      if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
      return str;
    };

    const csvData = applications.map(app => {
      const user = app.userId || {};

      // Manually compute completion percentage
      const totalQuestions = Object.keys(app.dynamicFormData || {}).length;
      const completedQuestions = Object.values(app.dynamicFormData || {}).filter(
        v => v !== null && v !== undefined && v !== ''
      ).length;
      const completionPercentage = totalQuestions > 0
        ? Math.round((completedQuestions / totalQuestions) * 100)
        : 0;

      const hasVideo = Object.values(app.dynamicFormData || {}).some(
        v => typeof v === 'string' && v.startsWith('data:video/')
      );


      return {
        'Application ID': escapeCSV(app._id.toString()),
        'First Name': escapeCSV(user.firstName || 'unknown'),
        'Last Name': escapeCSV(user.lastName || 'unknown'),
        'Email': escapeCSV(user.email || 'unknown'),
        'Phone': escapeCSV(user.phone || 'unknown'),
        'Street': escapeCSV(user.address?.street || 'unknown'),
        'City': escapeCSV(user.address?.city || 'unknown'),
        'State': escapeCSV(user.address?.state || 'unknown'),
        'Postal Code': escapeCSV(user.address?.postalCode || 'unknown'),
        'Country': escapeCSV(user.address?.country || 'unknown'),
        'Payment Plan': escapeCSV(user.selectedPaymentPlan || 'not selected'),
        'Status': escapeCSV(app.status || 'unknown'),
        'Submitted At': escapeCSV(app.submittedAt ? app.submittedAt.toISOString() : ''),
        'Reviewed At': escapeCSV(app.reviewedAt ? app.reviewedAt.toISOString() : ''),
        'Completion Percentage': escapeCSV(completionPercentage),
        'Has Video': escapeCSV(hasVideo ? 'Yes' : 'No'),
      };
    });

    const headers = Object.keys(csvData[0]);
    const csvRows = [
      headers.join(','),
      ...csvData.map(row => headers.map(field => row[field]).join(',')),
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=applications.csv');
    res.status(200).send(csvRows);

  } catch (error) {
    console.error('Download applications CSV error:', error);
    if (!res.headersSent) {
      return res.status(500).json({
        message: 'Failed to generate CSV download',
        error: error.message,
      });
    }
    res.end();
  }
};
