const express = require('express');
const router = express.Router();
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const { protect } = require('../middleware/auth');

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'lms_proctoring_snapshots',
        allowed_formats: ['jpg', 'png'],
    },
});

const upload = multer({ storage: storage });

// POST /api/upload/snapshot
router.post('/snapshot', protect, upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No image uploaded' });
    }

    // Return the secure URL from Cloudinary
    res.json({
        message: 'Snapshot uploaded',
        url: req.file.path,
        public_id: req.file.filename
    });
});

module.exports = router;
