const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
        trainerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

        questionText: { type: String, required: true, trim: true },
        isResolved: { type: Boolean, default: false },
        trainerReply: { type: String, default: "" }, // Optional: separate model not needed for simple Q&A

        createdAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
