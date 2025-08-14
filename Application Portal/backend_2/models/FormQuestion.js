import mongoose from "mongoose";

const FormQuestionSchema = new mongoose.Schema(
  {
    step: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormStep",
      required: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        "text",
        "textarea",
        "radio",
        "checkbox",
        "video",
        "file",
        "profile-photo",
      ],
      required: true,
    },
    options: {
      type: [String],
      default: undefined, // Only present if type is radio or checkbox
    },
    required: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

const FormQuestion = mongoose.model("FormQuestion", FormQuestionSchema);

export default FormQuestion;
