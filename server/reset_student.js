const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // Adjust path
require('dotenv').config();

const resetStudent = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lms');
        console.log('MongoDB Connected');

        const email = 'student@gmail.com';
        const password = 'student123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Find and update, or create if not exists
        const student = await User.findOneAndUpdate(
            { email: email },
            {
                name: 'Test Student',
                email: email,
                password: hashedPassword,
                role: 'student',
                // Ensure not blocked
                isBlocked: false
            },
            { new: true, upsert: true }
        );

        console.log('✅ Student credentials updated successfully!');
        console.log('Email:', email);
        console.log('Password:', password);

        process.exit();
    } catch (error) {
        console.error('Error resetting student:', error);
        process.exit(1);
    }
};

resetStudent();
