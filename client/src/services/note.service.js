import axios from '../api/axios';

export const getLessonNotes = async (lessonId) => {
    const response = await axios.get(`/student/notes/${lessonId}`);
    return response.data;
};

export const createNote = async (noteData) => {
    // noteData: { lessonId, content, timestamp }
    const response = await axios.post('/student/notes', noteData);
    return response.data;
};

export const deleteNote = async (noteId) => {
    const response = await axios.delete(`/student/notes/${noteId}`);
    return response.data;
};
