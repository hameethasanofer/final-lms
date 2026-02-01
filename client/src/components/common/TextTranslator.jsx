import React, { useEffect } from 'react';
import { toast } from 'react-hot-toast'; // Import Toast

const TextTranslator = ({ children }) => {
    // Simple Double-Click Handler
    useEffect(() => {
        const handleDoubleClick = () => {
            const sel = window.getSelection();
            if (!sel || sel.isCollapsed) return;

            const text = sel.toString().trim();
            if (text && !text.includes(' ') && text.length > 1) {
                // Feedback
                toast.success(`Defining: "${text}"`, { icon: '🔍', duration: 2000 });
                window.dispatchEvent(new CustomEvent('request_translation', { detail: text }));
            }
        };

        document.addEventListener('dblclick', handleDoubleClick);
        return () => document.removeEventListener('dblclick', handleDoubleClick);
    }, []);

    return (
        <>
            {children}
            {/* Visual Hint */}
            <div className="fixed bottom-2 right-20 text-[10px] text-gray-400 font-mono z-[40] pointer-events-none opacity-50">
                Double-click text to define
            </div>
        </>
    );
};

export default TextTranslator;
