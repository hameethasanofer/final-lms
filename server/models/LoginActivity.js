const mongoose = require('mongoose');

const loginActivitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: {
      type: String,
      enum: ['student', 'trainer', 'admin'],
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['LOGIN', 'LOGOUT', 'BLOCKED_LOGIN'],
      required: true,
      index: true,
    },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    meta: { type: Object, default: {} },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

module.exports = mongoose.model('LoginActivity', loginActivitySchema);
