const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { protect, studentOnly } = require('../middleware/auth');

// All student endpoints require auth + student role
router.use(protect, studentOnly);

// @route   GET api/student/courses (For CourseLibrary.jsx)
router.get('/courses', studentController.getAllCourses);

// @route   GET api/student/courses/:id (For CourseDetails.jsx)
router.get('/courses/:id', studentController.getCourseDetails);

// @route   GET api/student/enrolled (For StudentHome.jsx)
router.get('/enrolled', studentController.getEnrolledCourses);

// @route   POST api/student/enroll (For CourseDetails.jsx)
router.post('/enroll', studentController.enrollInCourse);

// @route   GET api/student/lessons/:id (For LessonViewer.jsx)
router.get('/lessons/:id', studentController.getLessonContent);

// @route   POST api/student/lessons/:id/complete
router.post('/lessons/:id/complete', studentController.markLessonComplete);

// --- ASSIGNMENTS & QUIZZES ---

// @route   GET api/student/tasks (For StudentTasks.jsx)
router.get('/tasks', studentController.getTasks);

// @route   GET api/student/assignments/:id
router.get('/assignments/:id', studentController.getAssignmentDetails);

// @route   POST api/student/assignments/:id/submit
router.post('/assignments/:id/submit', studentController.submitAssignment);

// @route   GET api/student/quizzes/:id
router.get('/quizzes/:id', studentController.getQuizDetails);

// @route   POST api/student/quizzes/:id/submit
router.post('/quizzes/:id/submit', studentController.submitQuiz);

// @route   GET api/student/grades (For StudentGrades.jsx)
router.get('/grades', studentController.getGrades);

// @route   POST api/student/feedback (For StudentFeedback.jsx)
router.post('/feedback', studentController.submitFeedback);

// @route   PUT api/student/profile (For ProfileSettings.jsx)
router.put('/profile', studentController.updateProfile);

// --- Q&A ---
// @route   POST api/student/questions (Submit)
router.post('/questions', studentController.askQuestion);

// @route   GET api/student/questions (My Questions)
router.get('/questions', studentController.getStudentQuestions);

module.exports = router;
