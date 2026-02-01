import React, { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import { getGrades } from '../../services/student.service';

const StudentGrades = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadGrades();
    }, []);

    async function loadGrades() {
        try {
            const data = await getGrades();
            setSubmissions(data);
        } catch (error) {
            console.error("Failed to load grades", error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
                <p className="text-gray-500 mt-1">View your performance and feedback</p>
            </div>

            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading grades...</div>
            ) : submissions.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <p className="text-gray-500">No graded submissions yet.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600 text-sm">Task Name</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm">Course</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm">Type</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm">Date</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm">Score</th>
                                <th className="p-4 font-semibold text-gray-600 text-sm">Feedback</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {submissions.map((sub) => (
                                <tr key={sub._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-gray-900">
                                        {/* taskModel can be 'Assignment' or 'Quiz', populate gave us taskId object */}
                                        {sub.taskId?.title || 'Deleted Task'}
                                    </td>
                                    <td className="p-4 text-gray-600">{sub.courseId?.title}</td>
                                    <td className="p-4">
                                        <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${sub.taskType === 'quiz' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                                            }`}>
                                            {sub.taskType}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm">
                                        {new Date(sub.submittedAt).toLocaleDateString()}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`font-bold ${(sub.marksObtained / sub.totalMarks) >= 0.7
                                                    ? 'text-green-600'
                                                    : (sub.marksObtained / sub.totalMarks) >= 0.4 ? 'text-yellow-600' : 'text-red-600'
                                                }`}>
                                                {sub.marksObtained}
                                            </span>
                                            <span className="text-gray-400">/ {sub.totalMarks}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm italic">
                                        {sub.feedback || "No feedback yet"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default StudentGrades;
