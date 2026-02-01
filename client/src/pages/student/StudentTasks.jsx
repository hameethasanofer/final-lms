import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { getTasks } from '../../services/student.service';

const StudentTasks = () => {
    const navigate = useNavigate();
    const [pending, setPending] = useState([]);
    const [completed, setCompleted] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending');

    useEffect(() => {
        loadTasks();
    }, []);

    async function loadTasks() {
        try {
            const data = await getTasks();
            setPending(data.pending || []);
            setCompleted(data.completed || []);
        } catch (error) {
            console.error("Failed to load tasks", error);
        } finally {
            setLoading(false);
        }
    }

    const tasksToShow = activeTab === 'pending' ? pending : completed;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
                    <p className="text-gray-500 mt-1">Manage your assignments and quizzes</p>
                </div>
            </div>

            <div className="flex border-b border-gray-200">
                <Tab
                    label={`To Do (${pending.length})`}
                    isActive={activeTab === 'pending'}
                    onClick={() => setActiveTab('pending')}
                />
                <Tab
                    label={`Completed (${completed.length})`}
                    isActive={activeTab === 'completed'}
                    onClick={() => setActiveTab('completed')}
                />
            </div>

            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading tasks...</div>
            ) : tasksToShow.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                    <div className="text-4xl mb-3">🎉</div>
                    <h3 className="text-lg font-bold text-gray-900">No tasks found</h3>
                    <p className="text-gray-500">You're all caught up!</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {tasksToShow.map((task) => (
                        <div key={task._id} className="bg-white p-5 rounded-xl border border-gray-200 hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 ${task.type === 'quiz' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                                    }`}>
                                    {task.type === 'quiz' ? '⏱️' : '📄'}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${task.type === 'quiz' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                                            }`}>
                                            {task.type}
                                        </span>
                                        <span className="text-xs text-gray-400">• {task.courseId?.title || 'Unknown Course'}</span>
                                    </div>
                                    <h3 className="font-bold text-gray-900">{task.title}</h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {task.type === 'quiz' ? `${task.timeLimitMinutes} mins • ${task.totalMarks} marks` : `Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Deadline'} • ${task.totalMarks} marks`}
                                    </p>
                                </div>
                            </div>

                            {activeTab === 'pending' && (
                                <Button
                                    className="!w-full md:!w-auto"
                                    onClick={() => navigate(task.type === 'quiz' ? `/student/quiz/${task._id}` : `/student/assignment/${task._id}`)}
                                >
                                    Start {task.type === 'quiz' ? 'Quiz' : 'Assignment'}
                                </Button>
                            )}
                            {activeTab === 'completed' && (
                                <span className="text-green-600 font-bold text-sm bg-green-50 px-3 py-1 rounded-full">
                                    Submitted
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

function Tab({ label, isActive, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${isActive
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
        >
            {label}
        </button>
    );
}

export default StudentTasks;
