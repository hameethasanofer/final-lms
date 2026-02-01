const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    target: { type: String, enum: ["course", "platform"], default: "course" }, // course -> trainer, platform -> admin

    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: function () { return this.target === 'course'; } },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: function () { return this.target === 'course'; } },

    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", trim: true },

    trainerReply: { type: String, default: "", trim: true },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
