const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lesson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course' // Optional, but good for filtering notes by course
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    timestamp: {
        type: Number, // Video timestamp in seconds (optional)
        default: 0
    }
}, { timestamps: true });

// Prevent generic "Note" name collision if project grows
module.exports = mongoose.model('Note', noteSchema);
