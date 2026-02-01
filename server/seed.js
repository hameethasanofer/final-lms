const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/lms');
    console.log('MongoDB Connected for Seeding');

    // Default Admin credentials (you can change later from Admin Settings)
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@gmail.com';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit();
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const newAdmin = new User({
      name: 'Super Admin',
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
    });

    await newAdmin.save();
    console.log('Default Admin User Created Successfully');
    console.log('Email: ' + adminEmail);
    console.log('Password: ' + adminPassword);

    process.exit();
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
