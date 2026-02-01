const mongoose = require('mongoose');
const User = require('./models/User');
const Course = require('./models/Course');
const Module = require('./models/Module');
const Lesson = require('./models/Lesson');
const Assignment = require('./models/Assignment');
const Quiz = require('./models/Quiz');
require('dotenv').config();

const verifyFlow = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        // 1. Create/Get Trainer
        let trainer = await User.findOne({ email: 'trainer_test@example.com' });
        if (!trainer) {
            trainer = await User.create({
                name: 'Test Trainer',
                email: 'trainer_test@example.com',
                password: 'password123',
                role: 'trainer',
                specialization: 'Testing'
            });
            console.log("Created Trainer:", trainer.email);
        } else {
            console.log("Trainer exists:", trainer.email);
        }

        // 2. Create Course
        const courseTitle = "E2E Verification Course " + Date.now();
        const course = await Course.create({
            trainerId: trainer._id,
            title: courseTitle,
            category: "Development",
            level: "beginner",
            description: "A course to verify full flow from creation to submission.",
            price: 0,
            status: "published",
            thumbnail: "https://via.placeholder.com/300"
        });
        console.log("Created Course:", course.title);

        // 3. Create Module
        const module = await Module.create({
            trainerId: trainer._id,
            courseId: course._id,
            title: "Verification Module 1",
            order: 1
        });
        console.log("Created Module:", module.title);

        // 4. Create Material (Lesson) - Notes
        const lesson = await Lesson.create({
            trainerId: trainer._id,
            courseId: course._id,
            moduleId: module._id,
            title: "Important Notes",
            type: "text",
            contentText: "These are the notes that the student should be able to read.",
            status: "published", // Crucial!
            durationMinutes: 5,
            order: 1
        });
        console.log("Created Lesson (Notes):", lesson.title);

        // 5. Create Assignment
        const assignment = await Assignment.create({
            trainerId: trainer._id,
            courseId: course._id,
            moduleId: module._id,
            lessonId: lesson._id,
            title: "Test Assignment",
            instructions: "Write a short paragraph about the notes.",
            totalMarks: 50,
            status: "published", // Crucial!
            dueDate: new Date(Date.now() + 86400000) // Tomorrow
        });
        console.log("Created Assignment:", assignment.title);

        // 6. Create Quiz
        const quiz = await Quiz.create({
            trainerId: trainer._id,
            courseId: course._id,
            moduleId: module._id,
            lessonId: lesson._id,
            title: "Test Quiz",
            totalMarks: 20,
            timeLimitMinutes: 10,
            status: "published", // Crucial!
            questions: [
                {
                    question: "Is this a test?",
                    options: ["Yes", "No", "Maybe", "Ask later"],
                    correctIndex: 0
                },
                {
                    question: "What color is the sky?",
                    options: ["Green", "Blue", "Red", "Yellow"],
                    correctIndex: 1
                }
            ]
        });
        console.log("Created Quiz:", quiz.title);

        console.log("\n--- SETUP COMPLETE ---");
        console.log("Course ID:", course._id);
        console.log("You can now log in as 'student@final.com' and enroll in this course.");

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

verifyFlow();
