const mongoose = require('mongoose');
const Course = require('./models/Course');
require('dotenv').config();

const seedPrices = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lms');
        console.log('MongoDB Connected');

        // Update Advanced Courses
        const advResult = await Course.updateMany(
            { level: 'advanced' },
            { $set: { price: 499 } }
        );
        console.log(`Updated ${advResult.modifiedCount} Advanced courses to ₹499`);

        // Update Intermediate Courses
        const intResult = await Course.updateMany(
            { level: 'intermediate' },
            { $set: { price: 299 } }
        );
        console.log(`Updated ${intResult.modifiedCount} Intermediate courses to ₹299`);

        // Ensure Beginners are Free
        const begResult = await Course.updateMany(
            { level: 'beginner' },
            { $set: { price: 0 } }
        );
        console.log(`Updated ${begResult.modifiedCount} Beginner courses to Free`);

        process.exit();
    } catch (error) {
        console.error('Error seeding prices:', error);
        process.exit(1);
    }
};

seedPrices();
