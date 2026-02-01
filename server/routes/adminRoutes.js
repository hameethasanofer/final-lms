const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// Dashboard summary
router.get('/summary', adminController.getSummary);

// Manage Users (CRUD + block/unblock + reset password)
router.get('/users', adminController.listUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.patch('/users/:id/block', adminController.blockUser);
router.patch('/users/:id/unblock', adminController.unblockUser);
router.patch('/users/:id/reset-password', adminController.resetUserPassword);

// Manage Courses
router.get('/courses', adminController.listCourses);
router.get('/courses/top', adminController.topEnrolledCourses);
router.delete('/courses/:id', adminController.deleteCourse);

// Feedback Review
router.get('/feedbacks', adminController.listFeedbacks);
router.delete('/feedbacks/:id', adminController.deleteFeedback);

// Recent Activity
router.get('/activity', adminController.listActivities);

// Admin Profile
router.get('/profile', adminController.getAdminProfile);
router.put('/profile', adminController.updateAdminProfile);
router.patch('/profile/password', adminController.changeAdminPassword);

module.exports = router;
