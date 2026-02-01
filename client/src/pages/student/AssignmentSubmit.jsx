import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { getAssignment, submitAssignment } from '../../services/student.service';

const AssignmentSubmit = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadData();
    }, [id]);

    async function loadData() {
        try {
            const data = await getAssignment(id);
            setTask(data.assignment);
            setSubmission(data.submission);
            if (data.submission) {
                setAnswer(data.submission.answerText);
            }
        } catch (error) {
            console.error("Failed to load assignment", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (!answer.trim()) return alert("Please write your answer");

        setSubmitting(true);
        try {
            await submitAssignment(id, { answerText: answer });
            alert("Assignment submitted successfully!");
            navigate('/student/tasks');
        } catch (error) {
            alert(error.response?.data?.message || "Submission failed");
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!task) return <div className="p-8 text-center">Assignment not found</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <Button onClick={() => navigate(-1)} className="!w-auto !bg-transparent !text-gray-500 hover:!text-gray-900 mb-4 px-0">
                ← Back
            </Button>

            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <span className="text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide mb-2 inline-block">
                            Assignment
                        </span>
                        <h1 className="text-3xl font-bold text-gray-900">{task.title}</h1>
                        <p className="text-gray-500 mt-1">{task.courseId?.title} • {task.lessonId?.title}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">{task.totalMarks}</div>
                        <div className="text-xs text-uppercase text-gray-400 font-bold">MARKS</div>
                    </div>
                </div>

                <div className="prose max-w-none text-gray-600 mb-8 bg-gray-50 p-6 rounded-xl border border-gray-100">
                    <h3 className="text-gray-900 font-bold text-sm uppercase mb-2">Instructions</h3>
                    {task.instructions || "No instructions provided."}
                </div>

                {submission ? (
                    <div className="bg-green-50 p-6 rounded-xl border border-green-100">
                        <h3 className="text-green-800 font-bold mb-2">✅ Submitted</h3>
                        <p className="text-green-700 text-sm mb-4">You submitted this assignment on {new Date(submission.submittedAt).toLocaleString()}</p>
                        <hr className="border-green-200 my-4" />
                        <h4 className="text-green-800 font-bold text-xs uppercase mb-2">Your Answer</h4>
                        <p className="text-gray-700">{submission.answerText}</p>
                        {submission.status === 'graded' && (
                            <div className="mt-4 pt-4 border-t border-green-200">
                                <p className="font-bold">Grade: {submission.marksObtained} / {submission.totalMarks}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="mb-6">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Your Answer</label>
                            <textarea
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                className="w-full h-40 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                                placeholder="Write your answer here..."
                                required
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button className="!w-auto" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Submit Assignment'}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AssignmentSubmit;
