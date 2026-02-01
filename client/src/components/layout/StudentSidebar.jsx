import { NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) =>
    [
        'block px-3 py-2 rounded-lg font-semibold text-sm',
        isActive
            ? 'bg-primary-600 text-white'
            : 'text-gray-900 hover:bg-gray-100',
    ].join(' ');

export default function StudentSidebar({ showClose = false, onClose, onNavigate }) {
    return (
        <aside className="w-72 lg:w-64 p-4 border-r border-gray-100 h-full lg:h-screen lg:sticky lg:top-0 bg-white">
            <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                    <h2 className="text-xl font-bold text-primary-600 m-0">LMS Student</h2>
                    <p className="mt-1 text-sm text-gray-500">Student Portal</p>
                </div>

                {showClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="lg:hidden px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold"
                    >
                        Close
                    </button>
                )}
            </div>

            <nav className="space-y-1">
                <NavLink to="/student/home" className={linkClass} onClick={onNavigate}>Dashboard</NavLink>
                <NavLink to="/student/courses" className={linkClass} onClick={onNavigate}>Course Library</NavLink>
                <NavLink to="/student/lessons" className={linkClass} onClick={onNavigate}>My Lessons</NavLink>
                <NavLink to="/student/grades" className={linkClass} onClick={onNavigate}>My Grades</NavLink>
                <NavLink to="/student/questions" className={linkClass} onClick={onNavigate}>Ask Question</NavLink>
                <NavLink to="/student/feedback" className={linkClass} onClick={onNavigate}>Give Feedback</NavLink>
                <NavLink to="/student/profile" className={linkClass} onClick={onNavigate}>My Profile</NavLink>
            </nav>
        </aside>
    );
}
