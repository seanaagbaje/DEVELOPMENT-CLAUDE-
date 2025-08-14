import mongoose from "mongoose";

const FormStepSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

const FormStep = mongoose.model("FormStep", FormStepSchema);

export default FormStep;
