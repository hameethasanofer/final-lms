const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // Adjust path if needed
require('dotenv').config();

const resetAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lms');
    console.log('MongoDB Connected');

    const email = 'admin@gmail.com';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Find and update, or create if not exists
    const admin = await User.findOneAndUpdate(
      { email: email },
      {
        name: 'Super Admin',
        email: email,
        password: hashedPassword,
        role: 'admin'
      },
      { new: true, upsert: true }
    );

    console.log('✅ Admin credentials updated successfully!');
    console.log('Email:', email);
    console.log('Password:', password);

    process.exit();
  } catch (error) {
    console.error('Error resetting admin:', error);
    process.exit(1);
  }
};

resetAdmin();
