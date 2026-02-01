import React, { useState, useEffect } from 'react';
import { getEnrolledCourses, askQuestion, getMyQuestions } from '../../services/student.service';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const AskQuestion = () => {
    const [courses, setCourses] = useState([]);
    const [questions, setQuestions] = useState([]);

    // Form State
    const [selectedCourse, setSelectedCourse] = useState("");
    const [questionText, setQuestionText] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [coursesData, questionsData] = await Promise.all([
                getEnrolledCourses(),
                getMyQuestions()
            ]);
            setCourses(coursesData);
            setQuestions(questionsData);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedCourse || !questionText) return alert("Please select a course and type a question.");

        setLoading(true);
        try {
            await askQuestion({
                courseId: selectedCourse,
                questionText
            });
            alert("Question submitted successfully!");
            setQuestionText("");
            setSelectedCourse("");
            fetchData(); // Refresh list
        } catch (error) {
            alert(error.response?.data?.message || "Failed to submit question");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Ask a Question</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Ask Form */}
                <Card className="p-6 h-fit">
                    <h2 className="text-lg font-semibold mb-4">Submit New Question</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
                            <select
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                value={selectedCourse}
                                onChange={(e) => setSelectedCourse(e.target.value)}
                                required
                            >
                                <option value="">-- Choose a Course --</option>
                                {courses.map(course => (
                                    <option key={course._id} value={course._id}>
                                        {course.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Question</label>
                            <textarea
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none min-h-[120px]"
                                placeholder="Type your question for the trainer here..."
                                value={questionText}
                                onChange={(e) => setQuestionText(e.target.value)}
                                required
                            />
                        </div>

                        <Button type="submit" variant="primary" disabled={loading} className="w-full">
                            {loading ? "Submitting..." : "Submit Question"}
                        </Button>
                    </form>
                </Card>

                {/* Question History */}
                <Card className="p-6">
                    <h2 className="text-lg font-semibold mb-4">My Recent Questions</h2>
                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                        {questions.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No questions asked yet.</p>
                        ) : (
                            questions.map(q => (
                                <div key={q._id} className="p-4 bg-gray-50 rounded-lg border">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded">
                                            {q.courseId?.title || "Unknown Course"}
                                        </span>
                                        <span className={`text-xs px-2 py-1 rounded ${q.isResolved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {q.isResolved ? 'Resolved' : 'Pending'}
                                        </span>
                                    </div>
                                    <p className="text-gray-800 text-sm mb-2">{q.questionText}</p>
                                    <div className="text-xs text-gray-400">
                                        {new Date(q.createdAt).toLocaleDateString()}
                                    </div>
                                    {q.trainerReply && (
                                        <div className="mt-3 pt-3 border-t">
                                            <p className="text-xs font-bold text-gray-600">Trainer Reply:</p>
                                            <p className="text-sm text-gray-700 mt-1">{q.trainerReply}</p>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AskQuestion;
