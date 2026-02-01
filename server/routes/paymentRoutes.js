const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createPaymentIntent } = require('../controllers/paymentController');

// All payment routes should be protected
router.post('/create-payment-intent', protect, createPaymentIntent);

module.exports = router;
