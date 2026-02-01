const Note = require('../models/Note');
const Lesson = require('../models/Lesson');

// @desc    Get notes for a specific lesson
// @route   GET /api/student/notes/:lessonId
// @access  Private (Student)
exports.getLessonNotes = async (req, res) => {
    try {
        const notes = await Note.find({
            user: req.user.id,
            lesson: req.params.lessonId
        }).sort({ createdAt: -1 }); // Newest first

        res.json(notes);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// @desc    Create a new note
// @route   POST /api/student/notes
// @access  Private (Student)
exports.createNote = async (req, res) => {
    try {
        const { lessonId, content, timestamp } = req.body;

        // Verify lesson exists (optional but good practice)
        // const lesson = await Lesson.findById(lessonId);
        // if (!lesson) return res.status(404).json({ msg: 'Lesson not found' });

        const newNote = new Note({
            user: req.user.id,
            lesson: lessonId,
            content,
            timestamp: timestamp || 0
        });

        const note = await newNote.save();
        res.json(note);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

// @desc    Delete a note
// @route   DELETE /api/student/notes/:id
// @access  Private (Student)
exports.deleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({ msg: 'Note not found' });
        }

        // Check user
        if (note.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await note.deleteOne();

        res.json({ msg: 'Note removed' });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
