const mongoose = require('mongoose');
const User = require('./models/User');
const StudentProfile = require('./models/StudentProfile');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lms')
  .then(async () => {
    const user = await User.findOne({ email: 'student_final_new@example.com' });
    if (!user) {
        console.log("User not found");
        process.exit();
    }
    
    const profile = await StudentProfile.findOne({ userId: user._id });
    
    console.log('--- USER COLLECTION ---');
    console.log('Name:', user.name);
    console.log('Bio:', user.bio);
    
    console.log('\n--- STUDENTPROFILES COLLECTION ---');
    if (profile) {
        console.log('FullName:', profile.fullName);
        console.log('Bio:', profile.bio);
        console.log('Phone:', profile.phone);
    } else {
        console.log('NO PROFILE FOUND IN STUDENTPROFILES COLLECTION');
    }
    
    process.exit();
  })
  .catch(err => console.log(err));
