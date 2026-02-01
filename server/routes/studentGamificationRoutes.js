const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const gamificationController = require('../controllers/gamificationController');

// All routes are protected
router.use(protect);

router.get('/me', gamificationController.getMyGamification);

module.exports = router;
