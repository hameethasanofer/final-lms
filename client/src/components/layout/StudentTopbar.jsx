import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from '../../api/axios';

export default function StudentTopbar({ onMenuClick }) {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [gamification, setGamification] = useState({ points: 0, level: 1 });

    // No gamification fetch needed anymore
    // useEffect(() => {
    //     if (user) {
    //         fetchGamification();
    //     }
    //     window.addEventListener('gamificationUpdated', fetchGamification);
    //     return () => window.removeEventListener('gamificationUpdated', fetchGamification);
    // }, [user]);

    // const fetchGamification = async () => {
    //     try {
    //         const res = await axios.get('/student/gamification/me');
    //         setGamification(res.data);
    //     } catch (error) {
    //         console.log("Gamification disabled");
    //     }
    // };

    function handleLogout() {
        logout();
        navigate('/login');
    }

    return (
        <header className="h-16 bg-white border-b border-gray-100 sticky top-0 z-20">
            <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200"
                        aria-label="Open menu"
                    >
                        ☰
                    </button>

                    <div className="min-w-0">
                        <h3 className="text-xl font-bold text-primary-600 m-0 truncate">LMS Student</h3>
                        <p className="text-xs text-gray-500 truncate">
                            Learn, track progress, and manage your courses
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                    {/* Gamification Stats */}
                    {/* Gamification Stats Removed */}

                    <div className="hidden sm:block text-sm text-gray-500">
                        Logged in as <b className="text-gray-700">{user?.role || 'student'}</b>
                    </div>

                    <button
                        type="button"
                        className="px-3 py-2 rounded-lg border border-gray-200 bg-primary-600 text-white font-semibold text-sm"
                        onClick={() => navigate('/student/profile')}
                    >
                        Hi, {user?.name?.split(' ')[0] || 'Student'}
                    </button>

                    <button
                        type="button"
                        className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-900 font-semibold text-sm"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}
