import FormStep from "../models/FormStep.js";
import FormQuestion from "../models/FormQuestion.js";
import Application from "../models/Application.js";
import ConsentLog from "../models/ConsentLog.js"; // NEW IMPORT
import mongoose from "mongoose";
import { v4 as uuidv4 } from 'uuid'; // NEW IMPORT

// Helper function to generate session ID
const generateSessionId = () => uuidv4();

// Get form structure for public use (application form)
export const getPublicFormStructure = async (req, res) => {
  try {
    const steps = await FormStep.find().sort({ order: 1 }).lean();

    const stepsWithQuestions = await Promise.all(
      steps.map(async (step) => {
        const questions = await FormQuestion.find({ step: step._id })
          .sort({ order: 1 })
          .lean();
        return { ...step, questions };
      })
    );

    // NEW: Set form session cookie (if user has functional consent)
    const consentId = req.signedCookies.consentId;
    if (consentId) {
      try {
        const consent = await ConsentLog.findOne({ consentId });
        if (consent?.choices?.functional) {
          const sessionId = generateSessionId();
          res.cookie('form_session', sessionId, {
            httpOnly: true,
            secure: process.env.COOKIE_SECURE === 'true',
            sameSite: 'Strict',
            maxAge: 24 * 60 * 60 * 1000, // 1 day
            signed: true
          });
          console.log(`📝 Form session cookie set: ${sessionId}`);
        }
      } catch (consentError) {
        console.error('Error checking consent for form session:', consentError);
      }
    }

    res.status(200).json({
      success: true,
      steps: stepsWithQuestions,
    });
  } catch (error) {
    console.error("Get public form structure error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve form structure",
      error: error.message,
    });
  }
};

// Save dynamic form data for a user
export const saveDynamicFormData = async (req, res) => {
  try {
    const { userId } = req.params;
    const { formData, currentStep, sectionId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format",
      });
    }

    // Find or create application for user
    let application = await Application.findOne({ userId });
    if (!application) {
      application = new Application({
        userId,
        dynamicFormData: {},
      });
    }

    // Update dynamic form data
    application.dynamicFormData = {
      ...application.dynamicFormData,
      ...formData,
    };

    // Check if required sections are complete
    const requiredCompletion = await application.checkRequiredCompletion();
    application._requiredSectionsComplete = requiredCompletion.percentage === 100;
    application._isComplete = requiredCompletion.percentage === 100;

    await application.save();

    // NEW: Set progress cookies (if user has functional consent)
    const consentId = req.signedCookies.consentId;
    if (consentId) {
      try {
        const consent = await ConsentLog.findOne({ consentId });
        if (consent?.choices?.functional) {
          // Set application step cookie
          if (currentStep) {
            res.cookie('application_step', currentStep, {
              httpOnly: true,
              secure: process.env.COOKIE_SECURE === 'true', 
              sameSite: 'Strict',
              maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
              signed: true
            });
            console.log(`📍 Application step cookie set: ${currentStep}`);
          }
          
          // Set last visited section cookie
          if (sectionId) {
            res.cookie('last_visited_section', sectionId, {
              httpOnly: true,
              secure: process.env.COOKIE_SECURE === 'true',
              sameSite: 'Strict', 
              maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
              signed: true
            });
            console.log(`📍 Last visited section cookie set: ${sectionId}`);
          }

          // Set form session data cookie
          res.cookie('form_session_data', JSON.stringify({
            lastSaved: new Date().toISOString(),
            completionPercentage: application.completionPercentage || 0,
            sectionsComplete: requiredCompletion.answered
          }), {
            httpOnly: true,
            secure: process.env.COOKIE_SECURE === 'true',
            sameSite: 'Strict',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
            signed: true
          });
        }
      } catch (consentError) {
        console.error('Error checking consent for progress cookies:', consentError);
      }
    }

    res.status(200).json({
      success: true,
      message: "Form data saved successfully",
      application: {
        _id: application._id,
        dynamicFormData: application.dynamicFormData,
        completionPercentage: application.completionPercentage,
        requiredCompletion: requiredCompletion,
        isComplete: requiredCompletion.percentage === 100,
      },
    });
  } catch (error) {
    console.error("Save dynamic form data error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save form data",
      error: error.message,
    });
  }
};

// Get user's dynamic form data
export const getDynamicFormData = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format",
      });
    }

    const application = await Application.findOne({ userId })
      .select("dynamicFormData status submittedAt reviewedAt")
      .lean();

    if (!application) {
      return res.status(200).json({
        success: true,
        formData: {},
        status: "Not Started",
        submittedAt: null,
        reviewedAt: null,
        completionPercentage: 0,
        requiredCompletion: { answered: 0, total: 0, percentage: 0 },
        isComplete: false,
      });
    }

    // NEW: Set last visited section cookie (if user has functional consent)
    const consentId = req.signedCookies.consentId;
    if (consentId) {
      try {
        const consent = await ConsentLog.findOne({ consentId });
        if (consent?.choices?.functional) {
          res.cookie('last_visited_section', 'form_data_access', {
            httpOnly: true,
            secure: process.env.COOKIE_SECURE === 'true',
            sameSite: 'Strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            signed: true
          });
        }
      } catch (consentError) {
        console.error('Error checking consent for section tracking:', consentError);
      }
    }

    // Create temporary instance for virtuals
    const tempApp = new Application(application);
    const requiredCompletion = await tempApp.checkRequiredCompletion();
    const isComplete = requiredCompletion.percentage === 100;

    res.status(200).json({
      success: true,
      formData: application.dynamicFormData || {},
      status: application.status || "Draft",
      submittedAt: application.submittedAt || null,
      reviewedAt: application.reviewedAt || null,
      completionPercentage: tempApp.completionPercentage || 0,
      requiredCompletion: requiredCompletion,
      isComplete: isComplete,
    });
  } catch (error) {
    console.error("Get dynamic form data error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve form data",
      error: error.message,
    });
  }
};