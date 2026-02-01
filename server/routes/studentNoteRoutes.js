const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const noteController = require('../controllers/studentNoteController');

// All routes are protected
router.use(protect);

router.get('/:lessonId', noteController.getLessonNotes);
router.post('/', noteController.createNote);
router.delete('/:id', noteController.deleteNote);

module.exports = router;
