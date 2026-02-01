const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // Common fields (Admin / Trainer / Student)
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'trainer', 'admin'],
      default: 'student',
      index: true,
    },

    // Profile fields (used by Trainer profile, and Admin profile as reference)
    phone: { type: String, default: '', trim: true },
    expertise: { type: String, default: '', trim: true },
    experienceYears: { type: Number, default: 0, min: 0 },
    linkedin: { type: String, default: '', trim: true },
    website: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true },

    // Access control
    isBlocked: { type: Boolean, default: false, index: true },
    blockedReason: { type: String, default: '', trim: true },

    // Activity tracking (for Recent Activity)
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: '', trim: true },
    lastUserAgent: { type: String, default: '', trim: true },

    // Preferences
    preferredLanguage: { type: String, default: 'en', trim: true },

    // Gamification (Student Only)
    gamification: {
      points: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      badges: [{
        id: String,
        name: String,
        icon: String, // Emoji or URL
        description: String,
        earnedAt: { type: Date, default: Date.now }
      }]
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
