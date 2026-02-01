const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lms')
  .then(async () => {
    const user = await User.findOne({ email: 'student_final_new@example.com' });
    console.log('User Profile:', {
        name: user.name,
        bio: user.bio,
        phone: user.phone
    });
    process.exit();
  })
  .catch(err => console.log(err));
