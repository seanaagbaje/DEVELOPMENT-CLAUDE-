import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    profilePhoto: {
      type: String, // e.g., store S3 URL or local file
    },
    role: {
      type: String,
      enum: ["user", "support", "admin", "super-admin"],
      default: "user",
    },
    profileComplete: {
      type: Boolean,
      default: false,
    },
    isApplicationCompleted: {
      type: Boolean,
      default: false,
    },
    applicationStatus: {
      type: String,
      enum: ["Not Started", "Draft", "In Review", "Accepted", "Rejected", "Waitlisted"],
      default: "Not Started",
    },
    formData: {
      type: Object,
      default: {},
    },
    selectedPaymentPlan: {
      type: String,
      enum: ["onetime", "plan", "not_selected"],
      default: "not_selected",
    },
    lastSectionCompleted: {
      type: String,
      enum: ["warmUp", "commitment", "purpose", "exclusivity", "optional"],
      default: null,
    },
    
    // NEW: Notification Settings for Cookie Consent Integration
    notificationSettings: {
      email: {
        marketing: { 
          type: Boolean, 
          default: false 
        },
        updates: { 
          type: Boolean, 
          default: true 
        },
        reminders: { 
          type: Boolean, 
          default: true 
        }
      },
      sms: {
        marketing: { 
          type: Boolean, 
          default: false 
        },
        updates: { 
          type: Boolean, 
          default: false 
        },
        reminders: { 
          type: Boolean, 
          default: false 
        }
      },
      push: {
        marketing: { 
          type: Boolean, 
          default: false 
        },
        updates: { 
          type: Boolean, 
          default: true 
        },
        reminders: { 
          type: Boolean, 
          default: true 
        }
      }
    },
    
    // Password reset fields
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ applicationStatus: 1 });
UserSchema.index({ createdAt: -1 });

// Compare entered password with hashed password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Hash the password only if it has been modified
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Virtual for full name
UserSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for notification preferences summary
UserSchema.virtual('notificationSummary').get(function() {
  const settings = this.notificationSettings;
  return {
    totalEnabled: Object.values(settings.email).filter(Boolean).length +
                  Object.values(settings.sms).filter(Boolean).length +
                  Object.values(settings.push).filter(Boolean).length,
    emailEnabled: Object.values(settings.email).filter(Boolean).length,
    smsEnabled: Object.values(settings.sms).filter(Boolean).length,
    pushEnabled: Object.values(settings.push).filter(Boolean).length,
    marketingOptIn: settings.email.marketing || settings.sms.marketing || settings.push.marketing
  };
});

// Method to update notification preferences
UserSchema.methods.updateNotificationPreferences = function(newSettings) {
  this.notificationSettings = {
    email: { ...this.notificationSettings.email, ...newSettings.email },
    sms: { ...this.notificationSettings.sms, ...newSettings.sms },
    push: { ...this.notificationSettings.push, ...newSettings.push }
  };
  return this.save();
};

// Static method to find users by notification preferences
UserSchema.statics.findByNotificationPreference = function(channel, type, value) {
  const query = {};
  query[`notificationSettings.${channel}.${type}`] = value;
  return this.find(query);
};

// ✅ Prevent model recompilation issue in dev/hot-reload environments
const User = mongoose.models.User || mongoose.model("User", UserSchema);
export default User;
