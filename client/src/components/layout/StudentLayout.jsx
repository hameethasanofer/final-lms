import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ChatWidget from '../common/ChatWidget';
import TextTranslator from '../common/TextTranslator'; 
import StudentSidebar from './StudentSidebar';
import StudentTopbar from './StudentTopbar';

export default function StudentLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Toaster position="top-right" reverseOrder={false} />
            <ChatWidget /> 
            {/* Desktop sidebar */}
            <div className="hidden lg:block">
                <StudentSidebar />
            </div>

            {/* Mobile sidebar drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-xl">
                        <StudentSidebar showClose onClose={() => setSidebarOpen(false)} onNavigate={() => setSidebarOpen(false)} />
                    </div>
                </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
                <StudentTopbar onMenuClick={() => setSidebarOpen(true)} />
                <main className="p-4 sm:p-6">
                    <TextTranslator>
                        <Outlet />
                    </TextTranslator>
                </main>
            </div>
        </div>
    );
}
