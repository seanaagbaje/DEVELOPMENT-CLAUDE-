import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

// Import your Mongoose models
import User from "./models/User.js";
import FormStep from "./models/FormStep.js";
import FormQuestion from "./models/FormQuestion.js";

// Load environment variables from .env file
dotenv.config();

// --- Configuration ---
// Get sensitive info from environment variables for security
const SUPER_ADMIN_EMAIL =
  process.env.SUPER_ADMIN_EMAIL || "superadmin@example.com";
const SUPER_ADMIN_PASSWORD =
  process.env.SUPER_ADMIN_PASSWORD || "supersecretpassword123";

/**
 * Connects to the MongoDB database.
 */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected...");
  } catch (err) {
    console.error("MongoDB Connection Error:", err.message);
    process.exit(1); // Exit process with failure
  }
};

/**
 * Creates the initial Super Admin user if one doesn't already exist.
 * This function is idempotent.
 */
const createSuperAdmin = async () => {
  try {
    // 1. Check if a super admin already exists
    const existingSuperAdmin = await User.findOne({ role: "super-admin" });

    if (existingSuperAdmin) {
      console.log("✅ Super admin already exists. Skipping creation.");
      return;
    }

    console.log("Creating initial super admin account...");

    // 2. Hash the password manually because we are not using the .save() hook which normally handles this
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(SUPER_ADMIN_PASSWORD, salt);

    // 3. Create the new super admin user
    const superAdmin = new User({
      firstName: "Super",
      lastName: "Admin",
      email: SUPER_ADMIN_EMAIL,
      password: hashedPassword, // Use the securely hashed password
      role: "super-admin",
      profileComplete: true,
    });

    await superAdmin.save();
    console.log("✅ Super admin created successfully!");
    console.log(`   Email: ${SUPER_ADMIN_EMAIL}`);
    console.log(`   Password: [Set in your .env file]`);
  } catch (error) {
    console.error("❌ Error creating super admin:", error);
    throw error; // Stop the script if this critical step fails
  }
};

/**
 * Creates the application form steps and questions if they don't exist.
 * This function is idempotent.
 */
const createFormStructure = async () => {
  try {
    // 1. Check if the form structure already exists to prevent duplicates
    const stepCount = await FormStep.countDocuments();
    if (stepCount > 0) {
      console.log("✅ Form structure already exists. Skipping creation.");
      return;
    }

    console.log("Creating application form structure...");

    // --- Step 1: Warm-up ---
    const warmUpStep = await FormStep.create({
      title: "Warm-up",
      description: "Let's start with some introductory questions",
      order: 1,
    });
    await FormQuestion.create([
      {
        step: warmUpStep._id,
        question:
          "If you were an animal in the jungle, which one would you be and why?",
        type: "textarea",
        required: true,
        order: 1,
      },
      {
        step: warmUpStep._id,
        question:
          "What's something you've accomplished that you're proud of but rarely talk about?",
        type: "textarea",
        required: true,
        order: 2,
      },
      {
        step: warmUpStep._id,
        question:
          "When you fall behind or feel lost, how do you typically respond?",
        type: "textarea",
        required: true,
        order: 3,
      },
    ]);

    // --- Step 2: Commitment & Capacity ---
    const commitmentStep = await FormStep.create({
      title: "Commitment & Capacity",
      description: "Understanding your availability and commitment level",
      order: 2,
    });
    await FormQuestion.create([
      {
        step: commitmentStep._id,
        question:
          "Do you currently have the ability to commit at least 6 - 10 focused hours per week to live learning, assessments, and study?",
        type: "radio",
        options: ["Yes", "No"],
        required: true,
        order: 1,
      },
      {
        step: commitmentStep._id,
        question:
          "Have you ever enrolled in a course or program and not completed it? If so, why?",
        type: "textarea",
        required: true,
        order: 2,
      },
      {
        step: commitmentStep._id,
        question:
          "Have you ever finished something hard that no one was forcing you to do? What was it?",
        type: "textarea",
        required: true,
        order: 3,
      },
    ]);

    // --- Step 3: Purpose & Psychology ---
    const purposeStep = await FormStep.create({
      title: "Purpose & Psychology",
      description: "Understanding your motivations and goals",
      order: 3,
    });
    await FormQuestion.create([
      {
        step: purposeStep._id,
        question: "Why do you want to learn how to trade? Be specific.",
        type: "textarea",
        required: true,
        order: 1,
      },
      {
        step: purposeStep._id,
        question:
          "What would change in your life if you became a consistently profitable trader?",
        type: "textarea",
        required: true,
        order: 2,
      },
      {
        step: purposeStep._id,
        question: "Who are you doing this for and why them?",
        type: "textarea",
        required: true,
        order: 3,
      },
      {
        step: purposeStep._id,
        question: "What does discipline mean to you?",
        type: "textarea",
        required: true,
        order: 4,
      },
    ]);

    // --- Step 4: Exclusivity & Filtering ---
    const exclusivityStep = await FormStep.create({
      title: "Exclusivity & Filtering",
      description: "Final assessment questions",
      order: 4,
    });
    await FormQuestion.create([
      {
        step: exclusivityStep._id,
        question:
          "The tuition price for the TradeIT Residency is $1,200 if accepted. Are you prepared to make that investment in your future?",
        type: "radio",
        options: ["Yes", "No"],
        required: true,
        order: 1,
      },
      {
        step: exclusivityStep._id,
        question:
          "Why do you believe you're a strong candidate for acceptance into TradeIT?",
        type: "textarea",
        required: true,
        order: 2,
      },
      {
        step: exclusivityStep._id,
        question: "If accepted, who's the first person you would tell and why?",
        type: "textarea",
        required: true,
        order: 3,
      },
    ]);

    // --- Step 5: Optional Bonus ---
    const optionalStep = await FormStep.create({
      title: "Optional Bonus",
      description: "Additional information and media submissions",
      order: 5,
    });
    await FormQuestion.create([
      {
        step: optionalStep._id,
        question:
          "Record a 60-second video explaining why you want to be a part of TradeIT",
        type: "video",
        required: false,
        order: 1,
      },
      {
        step: optionalStep._id,
        question: "Twitter Handle",
        type: "text",
        required: false,
        order: 2,
      },
      {
        step: optionalStep._id,
        question: "Instagram Handle",
        type: "text",
        required: false,
        order: 3,
      },
      {
        step: optionalStep._id,
        question: "LinkedIn Profile",
        type: "text",
        required: false,
        order: 4,
      },
      {
        step: optionalStep._id,
        question: "Facebook Profile",
        type: "text",
        required: false,
        order: 5,
      },
      {
        step: optionalStep._id,
        question: "Full Name",
        type: "text",
        required: false,
        order: 6,
      },
      {
        step: optionalStep._id,
        question: "Bio",
        type: "textarea",
        required: false,
        order: 7,
      },
    ]);

    console.log("✅ Form structure created successfully!");
  } catch (error) {
    console.error("❌ Error creating form structure:", error);
    throw error; // Stop the script if this critical step fails
  }
};

export { createSuperAdmin, createFormStructure };