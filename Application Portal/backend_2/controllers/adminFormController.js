import FormStep from "../models/FormStep.js";
import FormQuestion from "../models/FormQuestion.js";
import mongoose from "mongoose";

// Get all form steps with their questions
export const getFormStructure = async (req, res) => {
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

    res.status(200).json({
      success: true,
      steps: stepsWithQuestions,
    });
  } catch (error) {
    console.error("Get form structure error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve form structure",
      error: error.message,
    });
  }
};

// Create a new form step
export const createFormStep = async (req, res) => {
  try {
    const { title, description, order } = req.body;

    if (!title || !order) {
      return res.status(400).json({
        success: false,
        message: "Title and order are required",
      });
    }

    // Check if order already exists
    const existingStep = await FormStep.findOne({ order });
    if (existingStep) {
      return res.status(400).json({
        success: false,
        message: "A step with this order already exists",
      });
    }

    const step = new FormStep({
      title,
      description,
      order,
    });

    await step.save();

    res.status(201).json({
      success: true,
      step,
    });
  } catch (error) {
    console.error("Create form step error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create form step",
      error: error.message,
    });
  }
};

// Update a form step
export const updateFormStep = async (req, res) => {
  try {
    const { stepId } = req.params;
    const { title, description, order } = req.body;

    if (!mongoose.Types.ObjectId.isValid(stepId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid step ID format",
      });
    }

    const step = await FormStep.findById(stepId);
    if (!step) {
      return res.status(404).json({
        success: false,
        message: "Form step not found",
      });
    }

    // Check if new order conflicts with existing steps (excluding current step)
    if (order && order !== step.order) {
      const existingStep = await FormStep.findOne({
        order,
        _id: { $ne: stepId },
      });
      if (existingStep) {
        return res.status(400).json({
          success: false,
          message: "A step with this order already exists",
        });
      }
    }

    // Update fields
    if (title !== undefined) step.title = title;
    if (description !== undefined) step.description = description;
    if (order !== undefined) step.order = order;

    await step.save();

    res.status(200).json({
      success: true,
      step,
    });
  } catch (error) {
    console.error("Update form step error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update form step",
      error: error.message,
    });
  }
};

// Delete a form step and all its questions
export const deleteFormStep = async (req, res) => {
  try {
    const { stepId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(stepId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid step ID format",
      });
    }

    const step = await FormStep.findById(stepId);
    if (!step) {
      return res.status(404).json({
        success: false,
        message: "Form step not found",
      });
    }

    // Delete all questions associated with this step
    await FormQuestion.deleteMany({ step: stepId });

    // Delete the step
    await FormStep.findByIdAndDelete(stepId);

    res.status(200).json({
      success: true,
      message: "Form step and associated questions deleted successfully",
    });
  } catch (error) {
    console.error("Delete form step error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete form step",
      error: error.message,
    });
  }
};

// Create a new form question
export const createFormQuestion = async (req, res) => {
  try {
    const { step, question, type, options, required, order } = req.body;

    if (!step || !question || !type || !order) {
      return res.status(400).json({
        success: false,
        message: "Step, question, type, and order are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(step)) {
      return res.status(400).json({
        success: false,
        message: "Invalid step ID format",
      });
    }

    // Check if step exists
    const stepExists = await FormStep.findById(step);
    if (!stepExists) {
      return res.status(404).json({
        success: false,
        message: "Form step not found",
      });
    }

    // Validate question type
    const validTypes = [
      "text",
      "textarea",
      "radio",
      "checkbox",
      "video",
      "file",
      "profile-photo",
    ];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid question type",
      });
    }

    // Check if order already exists for this step
    const existingQuestion = await FormQuestion.findOne({ step, order });
    if (existingQuestion) {
      return res.status(400).json({
        success: false,
        message: "A question with this order already exists in this step",
      });
    }

    const formQuestion = new FormQuestion({
      step,
      question,
      type,
      options: ["radio", "checkbox"].includes(type) ? options : undefined,
      required: required || false,
      order,
    });

    await formQuestion.save();

    res.status(201).json({
      success: true,
      question: formQuestion,
    });
  } catch (error) {
    console.error("Create form question error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create form question",
      error: error.message,
    });
  }
};

// Update a form question
export const updateFormQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { question, type, options, required, order } = req.body;

    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID format",
      });
    }

    const formQuestion = await FormQuestion.findById(questionId);
    if (!formQuestion) {
      return res.status(404).json({
        success: false,
        message: "Form question not found",
      });
    }

    // Check if new order conflicts with existing questions in the same step
    if (order && order !== formQuestion.order) {
      const existingQuestion = await FormQuestion.findOne({
        step: formQuestion.step,
        order,
        _id: { $ne: questionId },
      });
      if (existingQuestion) {
        return res.status(400).json({
          success: false,
          message: "A question with this order already exists in this step",
        });
      }
    }

    // Validate question type if provided
    if (type) {
      const validTypes = [
        "text",
        "textarea",
        "radio",
        "checkbox",
        "video",
        "file",
        "profile-photo",
      ];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Invalid question type",
        });
      }
    }

    // Update fields
    if (question !== undefined) formQuestion.question = question;
    if (type !== undefined) {
      formQuestion.type = type;
      // Clear options if type doesn't support them
      if (!["radio", "checkbox"].includes(type)) {
        formQuestion.options = undefined;
      }
    }
    if (
      options !== undefined &&
      ["radio", "checkbox"].includes(formQuestion.type)
    ) {
      formQuestion.options = options;
    }
    if (required !== undefined) formQuestion.required = required;
    if (order !== undefined) formQuestion.order = order;

    await formQuestion.save();

    res.status(200).json({
      success: true,
      question: formQuestion,
    });
  } catch (error) {
    console.error("Update form question error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update form question",
      error: error.message,
    });
  }
};

// Delete a form question
export const deleteFormQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID format",
      });
    }

    const formQuestion = await FormQuestion.findById(questionId);
    if (!formQuestion) {
      return res.status(404).json({
        success: false,
        message: "Form question not found",
      });
    }

    await FormQuestion.findByIdAndDelete(questionId);

    res.status(200).json({
      success: true,
      message: "Form question deleted successfully",
    });
  } catch (error) {
    console.error("Delete form question error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete form question",
      error: error.message,
    });
  }
};
