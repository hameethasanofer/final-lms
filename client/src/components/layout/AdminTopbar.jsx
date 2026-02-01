import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../utils/auth';

export default function AdminTopbar({ onMenuClick }) {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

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
            <h3 className="text-xl font-bold text-primary-600 m-0 truncate">LMS Admin</h3>
            <p className="text-xs text-gray-500 truncate">
              Manage users, courses, feedback and settings
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          <div className="hidden sm:block text-sm text-gray-500">
            Logged in as <b className="text-gray-700">{user?.role || 'admin'}</b>
          </div>

          <button
            type="button"
            className="px-3 py-2 rounded-lg border border-gray-200 bg-primary-600 text-white font-semibold text-sm"
            onClick={() => navigate('/admin/profile')}
          >
            Hi, Admin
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
