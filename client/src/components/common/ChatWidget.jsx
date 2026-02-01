import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'ta', name: 'Tamil' },
    { code: 'hi', name: 'Hindi' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ml', name: 'Malayalam' },
    { code: 'te', name: 'Telugu' }
];

const ChatWidget = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [targetLang, setTargetLang] = useState(user?.preferredLanguage || 'en');
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm your AI Tutor. Double-click any word to translate it!", isBot: true }
    ]);
    const messagesEndRef = useRef(null);
    const [isTyping, setIsTyping] = useState(false);
    const [inputQuery, setInputQuery] = useState("");

    const quickQuestions = [
        "How do I submit?",
        "Show my grades",
        "Contact trainer",
        "Help with lesson"
    ];

    const toggleChat = () => setIsOpen(!isOpen);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async (text = inputQuery) => {
        if (!text.trim()) return;

        const userMsgId = Date.now();
        setMessages(prev => [...prev, { id: userMsgId, text: text, isBot: false }]);
        setInputQuery("");
        setIsTyping(true);

        setTimeout(async () => {
            const botResponse = await getBotResponse(text);
            setMessages(prev => [...prev, { id: Date.now(), text: botResponse, isBot: true }]);
            setIsTyping(false);
        }, 800);
    };

    // Dictionary & Translation Logic
    const lookupWord = async (word) => {
        let results = [];

        // 1. Definition (English)
        try {
            const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
            if (res.ok) {
                const data = await res.json();
                const def = data[0]?.meanings[0]?.definitions[0]?.definition;
                if (def) results.push(`📖 **Definition**: ${def}`);
            }
        } catch (e) { /* Ignore */ }

        // 2. Translation (Target Language)
        if (targetLang !== 'en') {
            try {
                // Using MyMemory API (Free)
                const res = await fetch(`https://api.mymemory.translated.net/get?q=${word}&langpair=en|${targetLang}`);
                const data = await res.json();
                if (data.responseData?.translatedText) {
                    const translated = data.responseData.translatedText;
                    const langName = LANGUAGES.find(l => l.code === targetLang)?.name || targetLang;
                    results.push(`🌍 **${langName}**: ${translated}`);
                }
            } catch (e) {
                results.push(`(Translation unavailable)`);
            }
        }

        if (results.length === 0) return `Sorry, I couldn't define "${word}".`;

        // Add helpful Google Translate link
        const googleLink = `https://translate.google.com/?sl=en&tl=${targetLang}&text=${word}&op=translate`;
        results.push(`🔗 [More Details](${googleLink})`);

        return results.join('\n\n');
    };

    const getBotResponse = async (question) => {
        const lowerQ = question.toLowerCase().trim();

        // Dictionary handling
        if (lowerQ.startsWith("define ") || lowerQ.split(" ").length === 1) {
            const word = lowerQ.startsWith("define ") ? lowerQ.replace("define ", "") : lowerQ;
            if (word.length > 2 && !["hi", "hey", "hello"].includes(word)) {
                return await lookupWord(word);
            }
        }

        if (lowerQ.includes("payment") || lowerQ.includes("buy")) return "To buy a course, click 'Buy Now' on the Course Details page. We support Credit Cards via Stripe.";
        if (lowerQ.includes("submit")) return "Go to 'Tasks' > Select Assignment > Upload your file.";
        if (lowerQ.includes("grades")) return "Check 'My Grades' in the sidebar.";

        return "I can help with definitions, translations, and navigation. Try double-clicking a word!";
    };

    useEffect(() => {
        const handleTranslationRequest = (e) => {
            const word = e.detail;
            setIsOpen(true);
            setMessages(prev => [...prev, { id: Date.now(), text: `Translate: "${word}"`, isBot: false }]);
            setIsTyping(true);

            setTimeout(async () => {
                const def = await lookupWord(word);
                setMessages(prev => [...prev, { id: Date.now() + 1, text: def, isBot: true }]);
                setIsTyping(false);
            }, 600);
        };

        window.addEventListener('request_translation', handleTranslationRequest);
        return () => window.removeEventListener('request_translation', handleTranslationRequest);
    }, [targetLang]); // Re-bind when lang changes

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
            {isOpen && (
                <div className="bg-white w-80 sm:w-96 rounded-2xl shadow-2xl border border-gray-200 flex flex-col mb-4 overflow-hidden animate-fade-in-up h-[500px]">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-4 text-white">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                                    <span className="text-xl">🤖</span>
                                </div>
                                <div>
                                    <h3 className="font-bold">AI Tutor</h3>
                                    <p className="text-xs opacity-80">Translations & Help</p>
                                </div>
                            </div>
                            <button onClick={toggleChat} className="text-white/80 hover:text-white transition-colors">✕</button>
                        </div>

                        {/* Language Selector */}
                        <div className="relative">
                            <select
                                value={targetLang}
                                onChange={(e) => setTargetLang(e.target.value)}
                                className="w-full bg-white/10 border border-white/20 text-white text-sm rounded-lg py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-white/50 cursor-pointer appearance-none"
                            >
                                {LANGUAGES.map(lang => (
                                    <option key={lang.code} value={lang.code} className="text-gray-900">
                                        Translate to: {lang.name}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2 pointer-events-none text-xs">▼</span>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 scrollbar-thin">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.isBot
                                        ? 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                        : 'bg-primary-600 text-white rounded-tr-none'
                                    }`}>
                                    {msg.text.split('\n').map((line, i) => {
                                        // Simple markdown parsing for links
                                        if (line.includes('[More Details]')) {
                                            const url = line.match(/\((.*?)\)/)?.[1];
                                            return <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="block mt-2 text-primary-600 font-bold hover:underline">🔗 Open in Google Translate</a>;
                                        }
                                        return <p key={i} className={i > 0 && line.trim() ? "mt-2" : ""}>{line}</p>;
                                    })}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex gap-1">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-3 bg-white border-t border-gray-100">
                        {/* Quick Chips */}
                        <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
                            {quickQuestions.map((q, idx) => (
                                <button key={idx} onClick={() => handleSend(q)} className="whitespace-nowrap text-[11px] bg-gray-100 hover:bg-primary-50 text-gray-600 hover:text-primary-700 px-3 py-1.5 rounded-full border border-gray-200 transition-all">
                                    {q}
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={inputQuery}
                                onChange={(e) => setInputQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Type a word or question..."
                                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                            />
                            <button
                                onClick={() => handleSend()}
                                className="bg-primary-600 text-white p-2 rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/20"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={toggleChat}
                className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 ${isOpen ? 'bg-white text-gray-500 rotate-90 border border-gray-200' : 'bg-gradient-to-r from-primary-600 to-primary-700 text-white'
                    }`}
            >
                {isOpen ? <span className="text-xl">✕</span> : <span className="text-2xl">💬</span>}
            </button>
        </div>
    );
};

export default ChatWidget;
