const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Module = require('./models/Module');
const Lesson = require('./models/Lesson');
const Quiz = require('./models/Quiz');
const Submission = require('./models/Submission');
const { submitQuiz } = require('./controllers/studentController');

// Mock Request/Response
const mockRes = () => {
    const res = {};
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (data) => { res.data = data; return res; };
    return res;
};

async function runVerify() {
    try {
        // CORRECT DB URI
        await mongoose.connect('mongodb://localhost:27017/lms');
        console.log('Connected to DB: lms');

        // 1. Get a Student (Should exist in live DB)
        const student = await User.findOne({ role: 'student' });
        if (!student) {
            console.log("No student found, creating temp...");
            await User.create({
                name: 'Temp Student',
                email: `temp_${Date.now()}@test.com`,
                password: 'pass',
                role: 'student'
            });
        } else {
            console.log(`Testing with student: ${student.email}`);
        }

        // 2. Create Dummy Data for Context
        const trainer = await User.findOne({ role: 'trainer' }) || await User.create({ name: 'T', email: 't@t.com', role: 'trainer' });
        const course = await Course.findOne() || await Course.create({ title: 'Simulated C', trainerId: trainer._id });
        const mod = await Module.findOne({ courseId: course._id }) || await Module.create({ title: 'M', courseId: course._id });
        const lesson = await Lesson.findOne({ courseId: course._id }) || await Lesson.create({ title: 'L', courseId: course._id, moduleId: mod._id });

        // 3. Create Advanced Quiz (1 MCQ, 1 Multi, 1 Short)
        const quiz = await Quiz.create({
            title: "Advanced Verify Quiz",
            trainerId: trainer._id,
            courseId: course._id,
            moduleId: mod._id,
            lessonId: lesson._id,
            totalMarks: 30, // 10 per Q
            passingMarks: 15,
            questions: [
                { type: 'mcq', question: "Q1", options: ["A", "B"], correctIndex: 0 }, // Ans: 0
                { type: 'multi', question: "Q2", options: ["X", "Y", "Z"], correctIndices: [0, 2] }, // Ans: [0, 2]
                { type: 'short_answer', question: "Q3", correctAnswer: "Code" } // Ans: "code"
            ],
            status: 'published'
        });
        console.log(`Created Quiz: ${quiz._id}`);

        // 4. Test Submission (Perfect Score)
        const req = {
            user: { id: student._id }, // Use the found or created student ID
            params: { id: quiz._id },
            body: {
                answers: [
                    0,              // Q1 Correct
                    [0, 2],         // Q2 Correct
                    "code"          // Q3 Correct
                ]
            }
        };

        const res = mockRes();
        console.log("Submitting perfect answers...");
        await submitQuiz(req, res);

        // Verify result
        const marks = res.data.submission ? res.data.submission.marksObtained : res.data.score; // Fallback depending on returned structure
        const feedback = res.data.submission ? res.data.submission.feedback : "";

        if (marks === 30 && feedback === 'Passed') {
            console.log("✅ PASSED: Perfect Score Logic Verified");
        } else {
            console.error("❌ FAILED: Score mismatch", res.data);
        }

        // 5. Cleanup
        await Quiz.findByIdAndDelete(quiz._id);
        await Submission.deleteMany({ taskId: quiz._id });
        // Don't delete persistent user/course

    } catch (err) {
        console.error("Verification Failed:", err);
    } finally {
        await mongoose.disconnect();
    }
}

runVerify();
