import React, { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { getEnrolledCourses, submitFeedback } from '../../services/student.service';

const StudentFeedback = () => {
    const [target, setTarget] = useState('course'); // 'course' or 'platform'
    const [courses, setCourses] = useState([]);
    const [selectedCourseId, setSelectedCourseId] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadCourses();
    }, []);

    async function loadCourses() {
        try {
            const data = await getEnrolledCourses();
            setCourses(data || []);
            if (data.length > 0) setSelectedCourseId(data[0]._id);
        } catch (error) {
            console.error("Failed to load courses", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        try {
            await submitFeedback({
                target,
                courseId: target === 'course' ? selectedCourseId : null,
                rating,
                comment
            });
            alert("Feedback submitted successfully! Thank you.");
            setComment("");
            setRating(5);
        } catch (error) {
            alert(error.response?.data?.message || "Failed to submit feedback");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Give Feedback</h1>

            <Card className="!p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Feedback Target */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Who is this feedback for?</label>
                        <div className="flex gap-4">
                            <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${target === 'course'
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-100 hover:border-gray-200'
                                }`}>
                                <input
                                    type="radio"
                                    name="target"
                                    value="course"
                                    checked={target === 'course'}
                                    onChange={() => setTarget('course')}
                                    className="hidden"
                                />
                                <div className="text-center">
                                    <div className="text-2xl mb-1">👨‍🏫</div>
                                    <div className={`font-bold ${target === 'course' ? 'text-primary-700' : 'text-gray-600'}`}>Trainer / Course</div>
                                </div>
                            </label>

                            <label className={`flex-1 p-4 rounded-xl border-2 cursor-pointer transition-all ${target === 'platform'
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-100 hover:border-gray-200'
                                }`}>
                                <input
                                    type="radio"
                                    name="target"
                                    value="platform"
                                    checked={target === 'platform'}
                                    onChange={() => setTarget('platform')}
                                    className="hidden"
                                />
                                <div className="text-center">
                                    <div className="text-2xl mb-1">🗳️</div>
                                    <div className={`font-bold ${target === 'platform' ? 'text-primary-700' : 'text-gray-600'}`}>Admin / Platform</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Course Selector (Only if Target = Course) */}
                    {target === 'course' && (
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Select Course</label>
                            {loading ? (
                                <p className="text-gray-500 text-sm">Loading courses...</p>
                            ) : courses.length === 0 ? (
                                <p className="text-red-500 text-sm">You are not enrolled in any courses to give feedback.</p>
                            ) : (
                                <select
                                    value={selectedCourseId}
                                    onChange={(e) => setSelectedCourseId(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-gray-200 outline-none focus:border-primary-500 transition-all bg-white"
                                >
                                    {courses.map(c => (
                                        <option key={c._id} value={c._id}>{c.title}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                    )}

                    {/* Rating */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Rating</label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`text-3xl transition-transform hover:scale-110 ${star <= rating ? 'text-yellow-400' : 'text-gray-200'
                                        }`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-gray-400 mt-1">
                            {rating === 5 ? "Excellent!" : rating === 1 ? "Poor" : rating === 3 ? "Average" : rating === 4 ? "Good" : "Fair"}
                        </p>
                    </div>

                    {/* Comment */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Your Message</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="w-full p-4 border border-gray-200 rounded-xl outline-none focus:border-primary-500 transition-all min-h-[120px]"
                            placeholder={target === 'course' ? "What did you like about this course?" : "How can we improve the platform?"}
                            required
                        />
                    </div>

                    <div className="flex justify-end">
                        <Button className="!w-auto" disabled={submitting || (target === 'course' && courses.length === 0)}>
                            {submitting ? 'Submitting...' : 'Submit Feedback'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default StudentFeedback;
