const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["mcq", "multi", "short_answer"], default: "mcq" },
    question: { type: String, required: true },
    options: { type: [String], default: [] }, // For mcq and multi
    correctIndex: { type: Number, default: 0 }, // For mcq
    correctIndices: { type: [Number], default: [] }, // For multi
    correctAnswer: { type: String, default: "" }, // For short_answer
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: "Lesson", required: true },

    title: { type: String, required: true, trim: true },
    timeLimitMinutes: { type: Number, default: 10, min: 0 },
    totalMarks: { type: Number, default: 100, min: 0 },
    passingMarks: { type: Number, default: 40, min: 0 },
    showFeedback: { type: Boolean, default: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },

    questions: { type: [questionSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);
