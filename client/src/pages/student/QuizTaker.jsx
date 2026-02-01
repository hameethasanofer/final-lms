import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { getQuiz, submitQuiz } from '../../services/student.service';
import { useAuth } from '../../context/AuthContext'; // Import Auth

const QuizTaker = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth(); // Get user for watermark

    const [quiz, setQuiz] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [timeLeft, setTimeLeft] = useState(null); // Timer State

    // --- PROCTORING STATE ---
    const [cameraActive, setCameraActive] = useState(false);
    const [warnings, setWarnings] = useState(0);
    const [violationMsg, setViolationMsg] = useState(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const timerRef = useRef(null); // Timer Ref

    useEffect(() => {
        loadData();

        // Prevent context menu (Right Click)
        const handleContextMenu = (e) => e.preventDefault();
        document.addEventListener('contextmenu', handleContextMenu);

        // Tab Switching / Blur Detection
        const handleVisibilityChange = () => {
            if (document.hidden) handleViolation("Tab switching is prohibited!");
        };
        const handleBlur = () => {
            handleViolation("Focus lost! Please stay on the quiz.");
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);

        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            stopCamera();
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [id]);

    // Timer Logic
    useEffect(() => {
        if (timeLeft === 0 && !submission && !submitting) {
            handleAutoSubmit();
        }
        if (timeLeft > 0 && !submission && !submitting) {
            timerRef.current = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
            return () => clearTimeout(timerRef.current);
        }
    }, [timeLeft]);

    const handleAutoSubmit = () => {
        alert("Time is up! Submitting your quiz.");
        handleSubmit();
    };

    async function loadData() {
        try {
            const data = await getQuiz(id);
            setQuiz(data.quiz);
            setSubmission(data.submission);
            if (data.quiz && !data.submission) {
                setTimeLeft(data.quiz.timeLimitMinutes * 60);
            }
        } catch (error) {
            console.error("Failed to load quiz", error);
        } finally {
            setLoading(false);
        }
    }

    // --- PROCTORING LOGIC ---
    const startProctoring = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setCameraActive(true);
            }
        } catch (err) {
            alert("Camera access is REQUIRED for proctoring. Please enable it to start.");
            console.error("Camera error:", err);
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
    };

    const handleViolation = (msg) => {
        // If already submitted, ignore
        if (submission || submitting) return;

        setWarnings(prev => {
            const newCount = prev + 1;
            setViolationMsg(`${msg} (Warning ${newCount}/3)`);

            // Auto-dismiss warning after 3s
            setTimeout(() => setViolationMsg(null), 3000);

            if (newCount >= 3) {
                alert("Max violations reached. Auto-submitting quiz.");
                handleSubmit();
            }
            return newCount;
        });
    };

    const handleOptionSelect = (qIdx, optIdx) => {
        setAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
    };

    const handleMultiSelect = (qIdx, optIdx) => {
        setAnswers(prev => {
            const current = prev[qIdx] || [];
            if (current.includes(optIdx)) {
                return { ...prev, [qIdx]: current.filter(i => i !== optIdx) };
            } else {
                return { ...prev, [qIdx]: [...current, optIdx] };
            }
        });
    };

    const handleShortAnswer = (qIdx, val) => {
        setAnswers(prev => ({ ...prev, [qIdx]: val }));
    };

    async function handleSubmit() {
        // Guard against double submission
        if (submitting) return;

        if (Object.keys(answers).length < (quiz?.questions?.length || 0) && warnings < 3) {
            if (!window.confirm("You haven't answered all questions. Submit anyway?")) return;
        }

        setSubmitting(true);
        const answersArray = quiz.questions.map((_, idx) => answers[idx] ?? -1);

        try {
            const res = await submitQuiz(id, { answers: answersArray });
            setSubmission(res.submission || { marksObtained: res.score, totalMarks: res.total }); // Fallback
            stopCamera();
            alert(`Quiz Submitted!`);
        } catch (error) {
            alert(error.response?.data?.message || "Submission failed");
            setSubmitting(false);
        }
    }

    if (loading) return <div className="p-8 text-center">Loading quiz...</div>;
    if (!quiz) return <div className="p-8 text-center">Quiz not found</div>;

    // --- BLOCKED IF NOT ENROLLED OR CAMERA OFF ---
    if (!submission && !cameraActive) {
        return (
            <div className="max-w-md mx-auto mt-20 p-8 text-center bg-white rounded-2xl border border-gray-100 shadow-xl">
                <div className="text-4xl mb-4">📷</div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Proctoring Required</h1>
                <p className="text-gray-500 mb-6">
                    This quiz is proctored. You must enable your camera to proceed.
                    <br /><span className="text-xs text-red-500">Anti-cheating measures active.</span>
                </p>
                <div className="bg-gray-100 w-full h-64 rounded-xl mb-6 overflow-hidden flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
                </div>
                {!cameraActive && (
                    <Button onClick={startProctoring} className="w-full">Enable Camera & Start</Button>
                )}
            </div>
        );
    }

    if (submission) {
        const isPassed = submission.marksObtained >= (quiz.passingMarks || 40);
        return (
            <div className="max-w-2xl mx-auto p-8 text-center bg-white rounded-2xl border border-gray-100 shadow-sm mt-8">
                <div className="text-6xl mb-4">{isPassed ? '🏆' : '📚'}</div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {isPassed ? 'Quiz Passed!' : 'Quiz Completed'}
                </h1>
                <p className={`text-lg font-bold mb-6 ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
                    {isPassed ? 'Congratulations!' : 'Keep practicing to improve your score.'}
                </p>
                <p className="text-gray-500 mb-6 font-medium">
                    You scored <span className="text-primary-600 text-xl">{submission.marksObtained}</span> / {submission.totalMarks || quiz.totalMarks}
                    <br />
                    <span className="text-xs text-gray-400">Passing score: {quiz.passingMarks || 40}</span>
                </p>
                <div className="flex justify-center gap-4">
                    <Button onClick={() => navigate('/student/tasks')} className="!w-auto">Back to Tasks</Button>
                </div>
            </div>
        );
    }

    // --- WATERMARK GENERATION ---
    const watermarkText = `${user?.email || 'Student'} - ${new Date().toLocaleDateString()}`;

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-20 select-none relative" onCopy={(e) => e.preventDefault()} onPaste={(e) => e.preventDefault()}>
            {/* WATERMARK OVERLAY */}
            <div className="fixed inset-0 pointer-events-none z-50 flex flex-wrap content-between justify-between opacity-5 overflow-hidden select-none">
                {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="transform -rotate-45 text-2xl font-black text-gray-900 m-10 whitespace-nowrap">
                        {watermarkText}
                    </div>
                ))}
            </div>

            {/* WEBCAM FEED (PIP) */}
            <div className="fixed bottom-4 right-4 w-48 h-36 bg-black rounded-lg shadow-2xl border-2 border-primary-500 overflow-hidden z-40 group">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
                <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full animate-pulse border border-white"></div>
                <div className="absolute bottom-1 left-2 text-[10px] text-white font-mono opacity-0 group-hover:opacity-100 transition-opacity">REC</div>
            </div>

            {/* HIDDEN CANVAS FOR SNAPSHOTS */}
            <canvas ref={canvasRef} className="hidden" />

            {/* VIOLATION WARNING */}
            {violationMsg && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-bounce font-bold">
                    ⚠️ {violationMsg}
                </div>
            )}

            <Button onClick={() => {
                if (window.confirm("Exit quiz? Progress will be lost.")) {
                    stopCamera();
                    navigate(-1);
                }
            }} className="!w-auto !bg-transparent !text-gray-500 hover:!text-gray-900 mb-4 px-0">
                ← Exit Quiz
            </Button>

            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-20 z-10">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">{quiz.title}</h1>
                    <p className="text-sm text-gray-500">{quiz.questions.length} Questions • {quiz.timeLimitMinutes} Mins</p>
                </div>

                <div className="flex items-center gap-6">
                    {timeLeft !== null && (
                        <div className={`text-right ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
                            <span className="text-xs font-bold uppercase block opacity-50">Time Left</span>
                            <span className="text-xl font-mono font-bold">
                                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                            </span>
                        </div>
                    )}
                    <div className="text-right">
                        <span className="text-xs font-bold text-gray-400 uppercase">Progress</span>
                        <div className="text-primary-600 font-bold">{Object.keys(answers).length} / {quiz.questions.length}</div>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {quiz.questions.map((q, idx) => (
                    <div key={q._id} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md">
                        <div className="flex gap-4 mb-6">
                            <span className="bg-gray-100 text-gray-600 w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0">
                                {idx + 1}
                            </span>
                            <div className="flex-1">
                                <h3 className="text-lg font-medium text-gray-900 pt-1">{q.question}</h3>
                                {q.type === 'multi' && <p className="text-xs text-blue-500 mt-1">Multiple answers possible</p>}
                            </div>
                        </div>

                        <div className="space-y-3 pl-12">
                            {q.type === 'mcq' && q.options.map((opt, optIdx) => (
                                <label
                                    key={optIdx}
                                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${answers[idx] === optIdx
                                        ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                                        : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${answers[idx] === optIdx ? 'border-primary-600' : 'border-gray-300'
                                        }`}>
                                        {answers[idx] === optIdx && <div className="w-2.5 h-2.5 bg-primary-600 rounded-full" />}
                                    </div>
                                    <input
                                        type="radio"
                                        name={`q-${idx}`}
                                        className="hidden"
                                        onChange={() => handleOptionSelect(idx, optIdx)}
                                        checked={answers[idx] === optIdx}
                                    />
                                    <span className="text-gray-700">{opt}</span>
                                </label>
                            ))}

                            {q.type === 'multi' && q.options.map((opt, optIdx) => (
                                <label
                                    key={optIdx}
                                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${answers[idx]?.includes(optIdx)
                                        ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                                        : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${answers[idx]?.includes(optIdx) ? 'border-primary-600 bg-primary-600' : 'border-gray-300'
                                        }`}>
                                        {answers[idx]?.includes(optIdx) && <div className="w-2 h-2 bg-white" />}
                                    </div>
                                    <input
                                        type="checkbox"
                                        className="hidden"
                                        onChange={() => handleMultiSelect(idx, optIdx)}
                                        checked={answers[idx]?.includes(optIdx)}
                                    />
                                    <span className="text-gray-700">{opt}</span>
                                </label>
                            ))}

                            {q.type === 'short_answer' && (
                                <input
                                    type="text"
                                    className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary-500 outline-none transition-all"
                                    placeholder="Type your answer here..."
                                    value={answers[idx] || ''}
                                    onChange={(e) => handleShortAnswer(idx, e.target.value)}
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end pt-6">
                <Button onClick={handleSubmit} disabled={submitting} className="!w-auto !px-8 !py-4 !text-lg shadow-xl shadow-primary-500/30 hover:shadow-primary-500/40">
                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                </Button>
            </div>
        </div>
    );
};

export default QuizTaker;
