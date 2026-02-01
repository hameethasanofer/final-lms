const mongoose = require('mongoose');
const Enrollment = require('./models/Enrollment');
const Course = require('./models/Course');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

const showProgress = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        const enrollments = await Enrollment.find({}).populate('courseId', 'title');
        console.log(`Found ${enrollments.length} enrollments:`);

        enrollments.forEach(e => {
            console.log("--------------------------------------------------");
            console.log(`Student ID: ${e.studentId}`);
            console.log(`Course: ${e.courseId.title}`);
            console.log(`Progress: ${e.progressPercent}%`);
            console.log(`Status: ${e.status}`);
            console.log(`Completed Lessons: ${e.completedLessons.length}`);
        });

    } catch (error) {
        console.error(error);
    } finally {
        mongoose.connection.close();
    }
};

showProgress();
