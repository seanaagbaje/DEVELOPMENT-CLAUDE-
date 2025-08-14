import mongoose from 'mongoose';

const consentLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Can be null for anonymous users
    index: true
  },
  consentId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  choices: {
    functional: {
      type: Boolean,
      default: false
    },
    analytics: {
      type: Boolean,
      default: false
    },
    marketing: {
      type: Boolean,
      default: false
    }
  },
  action: {
    type: String,
    enum: ['accept_all', 'reject_all', 'save_preferences'],
    required: true
  },
  region: {
    type: String,
    default: 'US',
    maxlength: 10
  },
  version: {
    type: String,
    default: '1.0.0',
    maxlength: 20
  },
  ipAddress: {
    type: String,
    maxlength: 45 // IPv6 compatible
  },
  userAgent: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true,
  // Add indexes for better performance
  index: {
    userId: 1,
    createdAt: -1
  }
});

// Compound index for efficient queries
consentLogSchema.index({ userId: 1, createdAt: -1 });
consentLogSchema.index({ consentId: 1 });

// Add TTL index to automatically delete old consent logs after 3 years
consentLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 94608000 }); // 3 years

export default mongoose.model('ConsentLog', consentLogSchema);