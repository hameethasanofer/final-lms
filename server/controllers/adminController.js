const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Feedback = require('../models/Feedback');
const LoginActivity = require('../models/LoginActivity');
const Module = require('../models/Module');
const Lesson = require('../models/Lesson');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Grade = require('../models/Grade');
const Quiz = require('../models/Quiz');

function toObjectId(id) {
  if (!id) return null;
  if (mongoose.Types.ObjectId.isValid(id)) return new mongoose.Types.ObjectId(id);
  return null;
}

function generateTempPassword() {
  // Simple temp password (user can reset)
  // Example: LMS + random 6 chars
  const rnd = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `LMS-${rnd}`;
}

// --------------------
// Dashboard Summary
// --------------------
exports.getSummary = async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalTrainers,
      totalAdmins,
      totalCourses,
      publishedCourses,
      totalFeedbacks,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'trainer' }),
      User.countDocuments({ role: 'admin' }),
      Course.countDocuments({}),
      Course.countDocuments({ status: 'published' }),
      Feedback.countDocuments({}),
      LoginActivity.find({})
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'name email role')
        .lean(),
    ]);

    res.json({
      users: { total: totalUsers, students: totalStudents, trainers: totalTrainers, admins: totalAdmins },
      courses: { total: totalCourses, published: publishedCourses },
      feedbacks: { total: totalFeedbacks },
      systemStatus: 'Online',
      recentActivities,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --------------------
// Manage Users
// --------------------
exports.listUsers = async (req, res) => {
  try {
    const { role, search } = req.query;

    const filter = {};
    if (role) filter.role = role;

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, role, password } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({ message: 'name, email, role are required' });
    }

    if (!['admin', 'trainer', 'student'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already in use' });

    const tempPassword = password || generateTempPassword();
    const hashed = await bcrypt.hash(tempPassword, 10);

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashed,
      role,
    });

    const safe = await User.findById(user._id).select('-password');

    // If password was auto-generated, return it once
    res.status(201).json({
      user: safe,
      tempPassword: password ? null : tempPassword,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const userId = toObjectId(req.params.id);
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    const allowed = [
      'name',
      'role',
      'phone',
      'expertise',
      'experienceYears',
      'linkedin',
      'website',
      'bio',
      'isBlocked',
      'blockedReason',
    ];

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    // Email update
    if (req.body.email !== undefined) {
      const newEmail = String(req.body.email).trim().toLowerCase();
      const existing = await User.findOne({ email: newEmail, _id: { $ne: userId } });
      if (existing) return res.status(400).json({ message: 'Email already in use' });
      updates.email = newEmail;
    }

    // Role validation
    if (updates.role && !['admin', 'trainer', 'student'].includes(updates.role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Prevent deleting/changing own role to non-admin accidentally
    if (String(req.user.id) === String(userId) && updates.role && updates.role !== 'admin') {
      return res.status(400).json({ message: 'You cannot remove your own admin role' });
    }

    const user = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true })
      .select('-password')
      .lean();

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const userId = toObjectId(req.params.id);
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    if (String(req.user.id) === String(userId)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const userId = toObjectId(req.params.id);
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    if (String(req.user.id) === String(userId)) {
      return res.status(400).json({ message: 'You cannot block your own account' });
    }

    const reason = req.body.reason || '';

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { isBlocked: true, blockedReason: reason } },
      { new: true }
    )
      .select('-password')
      .lean();

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.unblockUser = async (req, res) => {
  try {
    const userId = toObjectId(req.params.id);
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { isBlocked: false, blockedReason: '' } },
      { new: true }
    )
      .select('-password')
      .lean();

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.resetUserPassword = async (req, res) => {
  try {
    const userId = toObjectId(req.params.id);
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    const newPassword = (req.body.newPassword || '').trim();

    // ✅ If empty => keep old password (no change)
    if (!newPassword) {
      return res.json({ message: 'Password unchanged' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { password: hashed } },
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// --------------------
// Manage Courses
// --------------------
exports.listCourses = async (req, res) => {
  try {
    // Fetch courses with trainer + enrolled count
    const courses = await Course.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'trainerId',
          foreignField: '_id',
          as: 'trainer',
        },
      },
      { $unwind: { path: '$trainer', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'enrollments',
          localField: '_id',
          foreignField: 'courseId',
          as: 'enrollments',
        },
      },
      {
        $addFields: {
          enrolledCount: { $size: '$enrollments' },
          trainerName: '$trainer.name',
          trainerEmail: '$trainer.email',
        },
      },
      {
        $project: {
          enrollments: 0,
          'trainer.password': 0,
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.topEnrolledCourses = async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(Number(req.query.limit || 5), 20));

    const top = await Enrollment.aggregate([
      { $group: { _id: '$courseId', enrolledCount: { $sum: 1 } } },
      { $sort: { enrolledCount: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'course',
        },
      },
      { $unwind: '$course' },
      {
        $lookup: {
          from: 'users',
          localField: 'course.trainerId',
          foreignField: '_id',
          as: 'trainer',
        },
      },
      { $unwind: { path: '$trainer', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          courseId: '$_id',
          enrolledCount: 1,
          title: '$course.title',
          category: '$course.category',
          status: '$course.status',
          trainerName: '$trainer.name',
          trainerEmail: '$trainer.email',
          createdAt: '$course.createdAt',
        },
      },
    ]);

    res.json(top);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const courseId = toObjectId(req.params.id);
    if (!courseId) return res.status(400).json({ message: 'Invalid course id' });

    // Delete course and related data
    await Promise.all([
      Course.deleteOne({ _id: courseId }),
      Enrollment.deleteMany({ courseId }),
      Feedback.deleteMany({ courseId }),
      Module.deleteMany({ courseId }),
      Lesson.deleteMany({ courseId }),
      Assignment.deleteMany({ courseId }),
      Submission.deleteMany({ courseId }),
      Grade.deleteMany({ courseId }),
      Quiz.deleteMany({ courseId }),
    ]);

    res.json({ message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --------------------
// Feedback Review
// --------------------
exports.listFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({})
      .sort({ createdAt: -1 })
      .populate('trainerId', 'name email')
      .populate('studentId', 'name email')
      .populate('courseId', 'title')
      .lean();

    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteFeedback = async (req, res) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid feedback id' });

    const fb = await Feedback.findByIdAndDelete(id);
    if (!fb) return res.status(404).json({ message: 'Feedback not found' });

    res.json({ message: 'Feedback deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --------------------
// Recent Activity
// --------------------
exports.listActivities = async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(Number(req.query.limit || 50), 200));

    const activities = await LoginActivity.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('userId', 'name email role')
      .lean();

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --------------------
// Admin Profile
// --------------------
exports.getAdminProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').lean();
    if (!user) return res.status(404).json({ message: 'Admin not found' });
    if (user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateAdminProfile = async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'bio', 'expertise', 'experienceYears', 'linkedin', 'website'];

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Admin not found' });
    if (user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    // Email change requires passwordConfirm
    const newEmail = req.body.email?.trim()?.toLowerCase();
    if (newEmail && newEmail !== user.email) {
      const passwordConfirm = req.body.passwordConfirm;
      if (!passwordConfirm) {
        return res.status(400).json({ message: 'passwordConfirm is required to change email' });
      }

      const ok = await bcrypt.compare(passwordConfirm, user.password);
      if (!ok) return res.status(400).json({ message: 'Password confirmation is incorrect' });

      const exists = await User.findOne({ email: newEmail });
      if (exists) return res.status(400).json({ message: 'Email already in use' });

      user.email = newEmail;
    }

    Object.assign(user, updates);
    await user.save();

    const safe = await User.findById(user._id).select('-password');
    res.json(safe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'currentPassword and newPassword are required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Admin not found' });
    if (user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
