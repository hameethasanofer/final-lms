import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import { getEnrolledCourses } from '../../services/student.service';

const StudentHome = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [enrolled, setEnrolled] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEnrolled();
    }, []);

    async function loadEnrolled() {
        try {
            const data = await getEnrolledCourses();
            setEnrolled(data);
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0] || 'Student'}!</h1>
                        <p className="text-gray-500 mt-1">Ready to continue your learning journey?</p>
                    </div>
                    <Button onClick={() => navigate('/student/courses')} className="!w-full md:!w-auto">
                        Browse New Courses
                    </Button>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <ActionCard
                    title="My Learning"
                    icon="📚"
                    onClick={() => navigate('/student/courses')} // Consider linking to filtered view if needed
                />
                <ActionCard
                    title="My Lessons"
                    icon="🎓"
                    onClick={() => navigate('/student/lessons')}
                />
                <ActionCard
                    title="Feedback"
                    icon="💬"
                    onClick={() => navigate('/student/feedback')}
                />
                <ActionCard
                    title="Profile"
                    icon="👤"
                    onClick={() => navigate('/student/profile')}
                />
            </div>

            {/* Continue Learning Section */}
            <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">My Learning</h2>
                {loading ? (
                    <div className="text-gray-500">Loading your courses...</div>
                ) : enrolled.length === 0 ? (
                    <div className="bg-white p-8 rounded-xl border border-gray-200 text-center">
                        <p className="text-gray-500 mb-4">You haven't enrolled in any courses yet.</p>
                        <Button onClick={() => navigate('/student/courses')} className="!w-auto">Start Learning</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {enrolled.map((course) => (
                            <div key={course.enrollmentId} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                                onClick={() => navigate(`/student/course-details?id=${course._id}`)} // Or link to lessons directly
                            >
                                <div className="h-32 bg-primary-100 flex items-center justify-center text-4xl">
                                    🎓
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{course.title}</h3>
                                    <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
                                        <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${course.progress || 0}%` }}></div>
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>{course.progress || 0}% Complete</span>
                                        {/* <span>1h 20m left</span> */}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

function ActionCard({ title, icon, onClick }) {
    return (
        <button
            onClick={onClick}
            className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-gray-200 hover:border-primary-500 hover:shadow-sm transition-all text-center group"
        >
            <span className="text-2xl mb-2 group-hover:scale-110 transition-transform">{icon}</span>
            <span className="font-semibold text-gray-700 group-hover:text-primary-600">{title}</span>
        </button>
    );
}

export default StudentHome;
