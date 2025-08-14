import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Dynamic form data
    dynamicFormData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    status: {
      type: String,
      enum: ["Draft", "In Review", "Accepted", "Rejected", "Waitlisted"],
      default: "Draft",
    },

    submittedAt: { type: Date },
    reviewedAt: { type: Date },
    adminNotes: { type: String },
    selectedPlan: {
      id: { type: String },
      name: { type: String },
      price: { type: Number },
    },
    videoMetadata: {
      duration: { type: Number },
      size: { type: Number },
      format: { type: String },
      recordedAt: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

ApplicationSchema.index({ status: 1 });
ApplicationSchema.index({ createdAt: -1 });

// Helper method to check if required sections are complete
// Update checkRequiredCompletion method
ApplicationSchema.methods.checkRequiredCompletion = async function () {
  try {
    const FormQuestion = mongoose.model("FormQuestion");
    const requiredQuestions = await FormQuestion.find({ required: true });

    let answeredCount = 0;
    requiredQuestions.forEach((question) => {
      const answer = this.dynamicFormData[question._id];
      if (answer !== undefined && answer !== null && answer !== "") {
        answeredCount++;
      }
    });

    return {
      answered: answeredCount,
      total: requiredQuestions.length,
      percentage:
        requiredQuestions.length > 0
          ? Math.round((answeredCount / requiredQuestions.length) * 100)
          : 100,
    };
  } catch (error) {
    console.error("Error checking required completion:", error);
    return { answered: 0, total: 0, percentage: 0 };
  }
};

ApplicationSchema.virtual("completionPercentage").get(function () {
  let completed = 0;
  let total = 0;

  // For dynamic form data, count answered questions
  for (const key in this.dynamicFormData) {
    if (Object.hasOwnProperty.call(this.dynamicFormData, key)) {
      const value = this.dynamicFormData[key];
      if (value !== null && value !== undefined && value !== "") {
        completed++;
      }
      total++;
    }
  }

  return total > 0 ? Math.round((completed / total) * 100) : 0;
});

// Check if required sections are complete (excluding optional)
ApplicationSchema.virtual("requiredSectionsComplete").get(function () {
  // This will be calculated dynamically in the controller
  return this._requiredSectionsComplete || false;
});

ApplicationSchema.methods.isComplete = function () {
  // This will be calculated dynamically in the controller
  return this._isComplete || false;
};

ApplicationSchema.methods.submit = function () {
  if (this.isComplete()) {
    this.status = "In Review";
    this.submittedAt = new Date();
    return this.save();
  } else {
    throw new Error(
      `Application is not complete. Please answer all required questions.`
    );
  }
};

ApplicationSchema.pre("save", function (next) {
  // Don't auto-submit, let the user explicitly submit
  next();
});

ApplicationSchema.statics.getStats = async function () {
  const stats = await this.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const totalApplications = await this.countDocuments();
  const completedApplications = await this.countDocuments({
    status: { $ne: "Draft" },
  });

  const applicationsWithVideo = 0; // Placeholder for now

  const statsObject = {
    total: totalApplications,
    completed: completedApplications,
    draft: totalApplications - completedApplications,
    withVideo: applicationsWithVideo,
    byStatus: {},
  };

  stats.forEach((stat) => {
    statsObject.byStatus[stat._id] = stat.count;
  });

  return statsObject;
};

export default mongoose.model("Application", ApplicationSchema);
