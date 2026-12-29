// src/components/StudentWritingExercise.jsx
import React, { useState, useEffect } from 'react';
import { submitWritingWithLanguageTool, getWritingProgress } from '../services/grammarAPI';

const StudentWritingExercise = ({ exercise, courseId, onClose, onSubmitted }) => {
    const [answer, setAnswer] = useState('');
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [progress, setProgress] = useState(null);
    const [loadingProgress, setLoadingProgress] = useState(true);
    const [showModelAnswer, setShowModelAnswer] = useState(false);
    
    // Timer features
    const [timeLeft, setTimeLeft] = useState((exercise.duration || 30) * 60);
    const [isTimeUp, setIsTimeUp] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [showWordBank, setShowWordBank] = useState(false);
    const [showOutline, setShowOutline] = useState(false);
    const [outline, setOutline] = useState({
        introduction: '',
        body1: '',
        body2: '',
        conclusion: ''
    });

    // Word Bank data
    const wordBank = {
        'Introduction': ['Firstly', 'To begin with', 'Initially', 'First of all', 'It is important to note that'],
        'Linking': ['Moreover', 'Furthermore', 'In addition', 'Additionally', 'Not only... but also'],
        'Contrast': ['However', 'On the other hand', 'Nevertheless', 'Although', 'Despite this'],
        'Examples': ['For example', 'For instance', 'Such as', 'In particular', 'To illustrate'],
        'Conclusion': ['In conclusion', 'To sum up', 'Finally', 'Ultimately', 'All things considered']
    };

    // Fetch progress
    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const result = await getWritingProgress(courseId, exercise._id);
                if (result.success && result.progress) {
                    setProgress(result.progress);
                    if (result.progress.submissions?.length > 0) {
                        const lastSubmission = result.progress.submissions[result.progress.submissions.length - 1];
                        setAnswer(lastSubmission.text);
                        setWordCount(lastSubmission.wordCount);
                    }
                }
            } catch (error) {
                console.error('Error fetching progress:', error);
            } finally {
                setLoadingProgress(false);
            }
        };
        
        fetchProgress();
    }, [courseId, exercise._id]);

    // Timer
    useEffect(() => {
        if (submitted || loadingProgress) return;
        
        if (timeLeft <= 0) {
            setIsTimeUp(true);
            alert("⏰ Time's up! Your writing will be submitted automatically.");
            handleAutoSubmit();
            return;
        }
        
        const timer = setInterval(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);
        
        return () => clearInterval(timer);
    }, [timeLeft, submitted, loadingProgress]);

    // Auto-save every 30 seconds
    useEffect(() => {
        if (submitted || loadingProgress) return;
        
        const autoSaveInterval = setInterval(() => {
            if (answer.trim().length > 30) {
                saveDraft();
            }
        }, 30000);
        
        return () => clearInterval(autoSaveInterval);
    }, [answer, submitted, loadingProgress]);

    // Save outline
    useEffect(() => {
        if (showOutline && outline.introduction) {
            localStorage.setItem(`writing_outline_${exercise._id}`, JSON.stringify(outline));
        }
    }, [outline, showOutline, exercise._id]);

    const saveDraft = () => {
        if (!answer.trim()) return;
        setIsSaving(true);
        localStorage.setItem(`writing_draft_${exercise._id}`, answer);
        setLastSaved(new Date());
        setTimeout(() => setIsSaving(false), 500);
    };

    const handleAutoSubmit = async () => {
        if (answer.trim().length >= 30) {
            await handleSubmit(true);
        }
    };

    const handleAnswerChange = (e) => {
        const text = e.target.value;
        setAnswer(text);
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        setWordCount(words);
        setCharCount(chars);
        
        clearTimeout(window.typingTimer);
        window.typingTimer = setTimeout(() => {
            if (text.trim().length > 30) saveDraft();
        }, 3000);
    };

    const getTimerColor = () => {
        if (timeLeft < 60) return 'text-red-600 animate-pulse';
        if (timeLeft < 300) return 'text-orange-500';
        return 'text-green-600';
    };

    const getWordProgressColor = () => {
        const target = exercise.wordLimit || 200;
        const percent = (wordCount / target) * 100;
        if (percent >= 90) return 'bg-green-500';
        if (percent >= 70) return 'bg-yellow-500';
        if (percent >= 50) return 'bg-orange-500';
        return 'bg-red-500';
    };

    const getWordMessage = () => {
        const target = exercise.wordLimit || 200;
        if (wordCount >= target) 
            return '✅ Perfect! You\'ve reached the word limit.';
        if (wordCount >= target * 0.8) 
            return '👍 Great! Almost there.';
        if (wordCount >= target * 0.5) 
            return '📝 Good start. Add more details.';
        return '⚠️ Write more to reach the minimum.';
    };

    const handleSubmit = async (isAuto = false) => {
        if (answer.trim().length < 50 && !isAuto) {
            alert('⚠️ Please write at least 50 characters before submitting.');
            return;
        }

        const target = exercise.wordLimit || 200;
        if (wordCount < target * 0.5 && !isAuto) {
            const confirmSubmit = window.confirm(
                `⚠️ Your text has only ${wordCount} words. The recommended length is ${target} words.\n\nDo you want to submit anyway?`
            );
            if (!confirmSubmit) return;
        }

        setSubmitting(true);
        
        try {
            const result = await submitWritingWithLanguageTool(courseId, exercise._id, answer);
            
            if (result.success) {
                const feedbackData = {
                    score: result.score,
                    wordCount: result.wordCount,
                    targetWordCount: result.targetWordCount,
                    sentenceCount: result.sentenceCount,
                    strengths: result.strengths || [],
                    improvements: result.improvements || [],
                    suggestions: result.suggestions || [],
                    grammarErrors: result.grammarErrors || [],
                    spellingErrors: result.spellingErrors || []
                };
                
                setFeedback(feedbackData);
                setProgress({
                    attempts: result.attemptNumber,
                    bestScore: result.bestScore
                });
                setSubmitted(true);
                setShowFeedback(true);
                
                localStorage.removeItem(`writing_draft_${exercise._id}`);
                localStorage.removeItem(`writing_outline_${exercise._id}`);
                
                if (onSubmitted) onSubmitted();
                
                const score = result.score || 0;
                if (score >= 85) {
                    alert(`🎉 Excellent! Score: ${score}/100. Great grammar!`);
                } else if (score >= 70) {
                    alert(`✅ Good job! Score: ${score}/100. Check the feedback below.`);
                } else {
                    alert(`📝 Score: ${score}/100. Review the grammar suggestions and try again.`);
                }
            } else {
                alert(`❌ Error: ${result.error}`);
            }
        } catch (error) {
            console.error('Error:', error);
            alert(`❌ Error: ${error.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    const getScoreEmoji = (score) => {
        if (score >= 85) return '🏆';
        if (score >= 70) return '🎉';
        if (score >= 50) return '👍';
        return '💪';
    };

    const getScoreColor = (score) => {
        if (score >= 85) return 'from-green-500 to-emerald-600';
        if (score >= 70) return 'from-blue-500 to-cyan-600';
        if (score >= 50) return 'from-yellow-500 to-orange-600';
        return 'from-red-500 to-rose-600';
    };

    if (loadingProgress) {
        return (
            <div className="text-center py-12">
                <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading your progress...</p>
            </div>
        );
    }

    if (submitted && showFeedback && feedback) {
        return (
            <div className="space-y-6">
                {/* Score Card */}
                <div className={`rounded-xl p-6 text-center bg-gradient-to-r ${getScoreColor(feedback.score)} text-white shadow-lg`}>
                    <div className="text-5xl mb-2">{getScoreEmoji(feedback.score)}</div>
                    <h3 className="text-2xl font-bold mb-2">Submission Complete!</h3>
                    <div className="text-6xl font-bold mb-2">{feedback.score}<span className="text-2xl">/100</span></div>
                    <p className="text-white/80">Attempt #{progress?.attempts || 1} • Best Score: {progress?.bestScore || feedback.score}/100</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-center">
                        <div className="text-2xl">📝</div>
                        <div className="font-bold">{feedback.wordCount}</div>
                        <div className="text-xs text-gray-600">Words</div>
                        <div className="text-xs text-gray-400">Target: {feedback.targetWordCount}</div>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3 text-center">
                        <div className="text-2xl">💬</div>
                        <div className="font-bold">{feedback.sentenceCount}</div>
                        <div className="text-xs text-gray-600">Sentences</div>
                    </div>
                    <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-3 text-center">
                        <div className="text-2xl">🎯</div>
                        <div className="font-bold">{feedback.score}</div>
                        <div className="text-xs text-gray-600">Score</div>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3 text-center">
                        <div className="text-2xl">📊</div>
                        <div className="font-bold">{Math.round((feedback.wordCount / feedback.targetWordCount) * 100)}%</div>
                        <div className="text-xs text-gray-600">Completion</div>
                    </div>
                </div>

                {/* Grammar Errors Display */}
                {(feedback.grammarErrors && feedback.grammarErrors.length > 0) && (
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-5 border border-red-200 dark:border-red-800">
                        <h4 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-3 flex items-center gap-2">
                            <span>🔍</span> Grammar Issues Found
                        </h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {feedback.grammarErrors.slice(0, 10).map((error, idx) => (
                                <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-3 border-l-4 border-red-500">
                                    <p className="text-sm text-gray-800 dark:text-gray-200">{error.message}</p>
                                    {error.suggestion && (
                                        <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                                            💡 Suggestion: {error.suggestion}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Spelling Errors Display */}
                {(feedback.spellingErrors && feedback.spellingErrors.length > 0) && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-5 border border-yellow-200 dark:border-yellow-800">
                        <h4 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-3 flex items-center gap-2">
                            <span>📝</span> Spelling Mistakes
                        </h4>
                        <div className="space-y-2">
                            {feedback.spellingErrors.slice(0, 5).map((error, idx) => (
                                <div key={idx} className="bg-white dark:bg-gray-800 rounded-lg p-3 border-l-4 border-yellow-500">
                                    <p className="text-sm text-gray-800 dark:text-gray-200">{error.message}</p>
                                    {error.suggestion && (
                                        <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                                            💡 Correction: {error.suggestion}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Strengths */}
                {feedback.strengths && feedback.strengths.length > 0 && (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                        <h4 className="text-lg font-semibold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
                            <span>✅</span> What You Did Well
                        </h4>
                        <ul className="space-y-2">
                            {feedback.strengths.map((s, i) => (
                                <li key={i} className="text-green-700 dark:text-green-300 text-sm">• {s}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Areas to Improve */}
                {feedback.improvements && feedback.improvements.length > 0 && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-5 border border-yellow-200 dark:border-yellow-800">
                        <h4 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-3 flex items-center gap-2">
                            <span>⚠️</span> Areas to Improve
                        </h4>
                        <ul className="space-y-2">
                            {feedback.improvements.map((s, i) => (
                                <li key={i} className="text-yellow-700 dark:text-yellow-300 text-sm">• {s}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Tips to Improve */}
                {feedback.suggestions && feedback.suggestions.length > 0 && (
                    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-5 border border-purple-200 dark:border-purple-800">
                        <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
                            <span>💡</span> Tips to Improve
                        </h4>
                        <ul className="space-y-2">
                            {feedback.suggestions.map((s, i) => (
                                <li key={i} className="text-purple-700 dark:text-purple-300 text-sm">• {s}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* ========== TEACHER'S MODEL ANSWER SECTION ========== */}
                {exercise.teacherModelAnswer && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border-2 border-green-300 dark:border-green-700">
                        <button
                            onClick={() => setShowModelAnswer(!showModelAnswer)}
                            className="w-full flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg hover:shadow-md transition-all duration-200"
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">⭐</span>
                                <div className="text-left">
                                    <h4 className="font-bold text-green-800 dark:text-green-300 text-lg">
                                        Teacher's Model Answer
                                    </h4>
                                    <p className="text-sm text-green-600 dark:text-green-400">
                                        Compare your writing with a professional example
                                    </p>
                                </div>
                            </div>
                            <span className="text-2xl text-green-600">
                                {showModelAnswer ? '▼' : '▶'}
                            </span>
                        </button>
                        
                        {showModelAnswer && (
                            <div className="mt-4 animate-fadeIn">
                                <div className="bg-white dark:bg-gray-800 rounded-lg p-5 border border-green-200 dark:border-green-700 shadow-inner">
                                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-green-200 dark:border-green-700">
                                        <span className="text-xl">📖</span>
                                        <span className="font-semibold text-green-700 dark:text-green-300">
                                            Sample Answer
                                        </span>
                                    </div>
                                    <div className="prose prose-sm max-w-none dark:prose-invert">
                                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                                            {exercise.teacherModelAnswer}
                                        </p>
                                    </div>
                                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 rounded-lg">
                                        <p className="text-xs text-green-700 dark:text-green-400 flex items-center gap-2">
                                            <span>💡</span>
                                            Study this model answer to understand:
                                            <span className="font-medium">structure, vocabulary, tone, and paragraph development</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Listening Content (if any) */}
                {exercise.listeningContent && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                        <h4 className="text-md font-semibold text-blue-800 mb-2">🎧 Listening Content:</h4>
                        <p className="text-gray-700 dark:text-gray-300 text-sm italic mb-3">
                            "{exercise.listeningContent}"
                        </p>
                        {exercise.audioUrl && (
                            <audio controls className="w-full">
                                <source src={`${process.env.REACT_APP_API_URL || 'https://englishapp-bf4s.onrender.com'}${exercise.audioUrl}`} type="audio/mpeg" />
                                Your browser does not support the audio tag.
                            </audio>
                        )}
                    </div>
                )}

                {/* Your Submission */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                    <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <span>📖</span> Your Submission
                    </h4>
                    <div className="bg-white dark:bg-gray-700 rounded-lg p-4 max-h-64 overflow-y-auto">
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{answer}</p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button 
                        onClick={onClose} 
                        className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-300 font-medium"
                    >
                        Close
                    </button>
                    <button 
                        onClick={() => { 
                            setSubmitted(false); 
                            setShowFeedback(false); 
                            setShowModelAnswer(false);
                            setAnswer(''); 
                            setWordCount(0); 
                            setCharCount(0);
                            setTimeLeft((exercise.duration || 30) * 60);
                            setIsTimeUp(false);
                        }} 
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 transition-all duration-300 font-medium"
                    >
                        🔄 Try Again
                    </button>
                </div>
            </div>
        );
    }

    const targetWordLimit = exercise.wordLimit || 200;
    const timeMinutes = Math.floor(timeLeft / 60);
    const timeSeconds = timeLeft % 60;

    return (
        <div className="space-y-6">
            {/* Header with Timer */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl p-6 shadow-lg">
                <div className="flex justify-between items-start flex-wrap gap-4">
                    <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2">✍️ {exercise.title}</h3>
                        <div className="flex flex-wrap gap-3 mt-3">
                            <span className="bg-white/20 px-3 py-1 rounded-full text-sm">Level: {exercise.level || 'B1'}</span>
                            <span className="bg-white/20 px-3 py-1 rounded-full text-sm">🎯 Target: {targetWordLimit} words</span>
                            <span className="bg-white/20 px-3 py-1 rounded-full text-sm">⏱️ {exercise.duration || 30} min</span>
                            {exercise.textType && (
                                <span className="bg-white/20 px-3 py-1 rounded-full text-sm">📝 Type: {exercise.textType}</span>
                            )}
                        </div>
                        {progress && progress.attempts > 0 && (
                            <div className="mt-3 text-sm bg-white/10 rounded-lg p-2 inline-block">
                                Previous attempts: {progress.attempts} | Best score: {progress.bestScore}/100
                            </div>
                        )}
                    </div>
                    <div className={`text-3xl font-mono font-bold bg-black/30 px-4 py-2 rounded-xl ${getTimerColor()}`}>
                        ⏱️ {timeMinutes}:{timeSeconds.toString().padStart(2, '0')}
                    </div>
                </div>
            </div>

            {/* Learning Objective (if provided) */}
            {exercise.learningObjective && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border-l-4 border-blue-500">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-2">
                        <span>🎯</span> Learning Objective
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">{exercise.learningObjective}</p>
                </div>
            )}

            {/* Warm-Up Question (if provided) */}
            {exercise.warmUpQuestion && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border-l-4 border-yellow-500">
                    <h4 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-1 flex items-center gap-2">
                        <span>🔥</span> Warm-Up Question
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300 text-sm italic">{exercise.warmUpQuestion}</p>
                    <p className="text-xs text-gray-500 mt-2">💡 Think about this before you start writing</p>
                </div>
            )}

            {/* Model Text (if provided) */}
            {exercise.modelText && (
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-5 border border-gray-200 dark:border-gray-600">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <span>📖</span> Model Text
                    </h4>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-3">
                        <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed text-sm">
                            {exercise.modelText}
                        </p>
                    </div>
                    {exercise.modelAnalysis && (
                        <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <p className="text-sm text-blue-800 dark:text-blue-300">
                                <span className="font-semibold">📝 Analysis:</span> {exercise.modelAnalysis}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Useful Vocabulary (if provided) */}
            {exercise.usefulVocabulary && exercise.usefulVocabulary.length > 0 && (
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-5 border border-purple-200 dark:border-purple-800">
                    <h4 className="font-semibold text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
                        <span>📚</span> Useful Vocabulary
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {exercise.usefulVocabulary.map((item, idx) => (
                            <span key={idx} className="px-3 py-1.5 bg-white dark:bg-gray-800 rounded-full text-sm border border-purple-200 dark:border-purple-700">
                                {item.phrase || item.word}
                                {item.category && <span className="text-xs text-gray-500 ml-1">({item.category})</span>}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Structure Template (if provided) */}
            {exercise.structureTemplate && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-5 border border-green-200 dark:border-green-800">
                    <h4 className="font-semibold text-green-800 dark:text-green-300 mb-2 flex items-center gap-2">
                        <span>🏗️</span> Structure Template
                    </h4>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <code className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {exercise.structureTemplate}
                        </code>
                    </div>
                </div>
            )}

            {/* Controlled Practice (if provided) */}
            {exercise.controlledPractice && (
                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-5 border border-indigo-200 dark:border-indigo-800">
                    <h4 className="font-semibold text-indigo-800 dark:text-indigo-300 mb-2 flex items-center gap-2">
                        <span>✏️</span> Controlled Practice
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300 text-sm whitespace-pre-wrap">
                        {exercise.controlledPractice}
                    </p>
                </div>
            )}

            {/* Writing Prompt */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-6 border-2 border-orange-300 dark:border-orange-700">
                <h4 className="font-bold text-orange-800 dark:text-orange-300 text-lg mb-3 flex items-center gap-2">
                    <span>🎯</span> Your Writing Task
                </h4>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-5 mb-4">
                    <p className="text-gray-800 dark:text-gray-200 text-lg leading-relaxed">
                        {exercise.prompt || exercise.mainTaskTopic || 'No prompt provided'}
                    </p>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">📝 Word Limit:</span>
                        <span>{exercise.wordLimit || 200} words</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">⏱️ Time:</span>
                        <span>{exercise.duration || 30} minutes</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">⭐ Difficulty:</span>
                        <span className="capitalize">{exercise.difficulty || 'Medium'}</span>
                    </div>
                </div>
            </div>

            {/* Hints */}
            {exercise.hints && exercise.hints.length > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border border-yellow-200">
                    <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                        <span>💡</span> Helpful Hints
                    </h4>
                    <ul className="space-y-1">
                        {exercise.hints.map((hint, idx) => (
                            <li key={idx} className="text-sm text-yellow-700 dark:text-yellow-300">• {hint}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Self-Check Checklist (if provided) */}
            {exercise.selfChecklist && exercise.selfChecklist.length > 0 && (
                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-5 border border-teal-200 dark:border-teal-800">
                    <h4 className="font-semibold text-teal-800 dark:text-teal-300 mb-3 flex items-center gap-2">
                        <span>✅</span> Self-Check Checklist
                    </h4>
                    <div className="space-y-2">
                        {exercise.selfChecklist.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                                <input type="checkbox" className="mt-1 w-4 h-4 rounded border-gray-300" />
                                <span className="text-sm text-gray-700 dark:text-gray-300">{item.text || item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Audio Player */}
            {exercise.audioUrl && exercise.audioUrl !== '/audios/daily-routine.mp3' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                    <h4 className="text-md font-semibold text-blue-800 mb-2">🎧 Audio:</h4>
                    <audio controls className="w-full" key={exercise.audioUrl}>
                        <source src={`${process.env.REACT_APP_API_URL || 'https://englishapp-bf4s.onrender.com'}${exercise.audioUrl}`} type="audio/mpeg" />
                        Your browser does not support the audio tag.
                    </audio>
                </div>
            )}

            {/* Outline Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border p-6">
                <button
                    type="button"
                    onClick={() => setShowOutline(!showOutline)}
                    className="text-indigo-600 dark:text-indigo-400 text-sm flex items-center gap-1 hover:underline"
                >
                    <span>📋</span>
                    {showOutline ? 'Hide Outline' : 'Plan Your Writing (Outline)'}
                </button>
                
                {showOutline && (
                    <div className="mt-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                        <h5 className="font-semibold mb-3 text-indigo-800 dark:text-indigo-300">📝 Writing Outline</h5>
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm font-medium">Introduction:</label>
                                <textarea 
                                    value={outline.introduction}
                                    onChange={(e) => setOutline({...outline, introduction: e.target.value})}
                                    rows={2}
                                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700"
                                    placeholder="What will you write in your introduction?"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Body Paragraph 1:</label>
                                <textarea 
                                    value={outline.body1}
                                    onChange={(e) => setOutline({...outline, body1: e.target.value})}
                                    rows={2}
                                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700"
                                    placeholder="First main point..."
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Body Paragraph 2:</label>
                                <textarea 
                                    value={outline.body2}
                                    onChange={(e) => setOutline({...outline, body2: e.target.value})}
                                    rows={2}
                                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700"
                                    placeholder="Second main point..."
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Conclusion:</label>
                                <textarea 
                                    value={outline.conclusion}
                                    onChange={(e) => setOutline({...outline, conclusion: e.target.value})}
                                    rows={2}
                                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700"
                                    placeholder="How will you conclude?"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            💡 Tip: Plan before you write. Good planning leads to better writing!
                        </p>
                    </div>
                )}
            </div>

            {/* Word Bank Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border p-6">
                <button
                    type="button"
                    onClick={() => setShowWordBank(!showWordBank)}
                    className="text-purple-600 dark:text-purple-400 text-sm flex items-center gap-1 hover:underline"
                >
                    <span>📚</span>
                    {showWordBank ? 'Hide Word Bank' : 'Show Word Bank (Click words to insert)'}
                </button>
                
                {showWordBank && (
                    <div className="mt-3 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                            {Object.entries(wordBank).map(([category, words]) => (
                                <div key={category}>
                                    <h6 className="font-semibold text-purple-800 dark:text-purple-300 text-sm mb-2">
                                        {category}
                                    </h6>
                                    <div className="flex flex-wrap gap-1">
                                        {words.map(word => (
                                            <button
                                                key={word}
                                                onClick={() => setAnswer(prev => {
                                                    const newAnswer = prev + ' ' + word + ' ';
                                                    const wordsCount = newAnswer.trim().split(/\s+/).length;
                                                    setWordCount(wordsCount);
                                                    return newAnswer;
                                                })}
                                                className="px-2 py-1 bg-white dark:bg-gray-700 border border-purple-200 dark:border-purple-700 rounded text-xs hover:bg-purple-100 transition"
                                            >
                                                {word}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Writing Area */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border p-6">
                <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                    <h4 className="text-lg font-semibold">📝 Your Answer</h4>
                    <div className="flex gap-3">
                        <div className={`text-sm px-3 py-1 rounded-full ${
                            wordCount >= targetWordLimit ? 'bg-green-100 text-green-700' :
                            wordCount >= targetWordLimit * 0.7 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-600'
                        }`}>📝 Words: {wordCount} / {targetWordLimit}</div>
                        <div className="text-sm px-3 py-1 bg-gray-100 rounded-full">🔤 Characters: {charCount}</div>
                    </div>
                </div>
                
                <textarea 
                    value={answer} 
                    onChange={handleAnswerChange} 
                    rows={14}
                    disabled={isTimeUp}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none font-mono text-sm"
                    placeholder="Start writing your answer here... (minimum 50 characters)" 
                />
                
                {/* Progress Bar */}
                <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                        <span>Progress:</span>
                        <span className={wordCount >= targetWordLimit ? 'text-green-600' : 'text-gray-500'}>
                            {Math.min(100, Math.round((wordCount / targetWordLimit) * 100))}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
                        <div 
                            className={`h-2.5 rounded-full transition-all duration-300 ${getWordProgressColor()}`}
                            style={{ width: `${Math.min(100, (wordCount / targetWordLimit) * 100)}%` }}
                        ></div>
                    </div>
                    <p className="text-xs mt-1 text-gray-500">{getWordMessage()}</p>
                </div>
                
                {/* Auto-save status */}
                <div className="text-right text-xs text-gray-400 mt-2">
                    {isSaving ? '💾 Saving...' : lastSaved ? `💾 Saved at ${lastSaved.toLocaleTimeString()}` : ''}
                </div>
                
                {/* Buttons */}
                <div className="flex justify-between items-center mt-5">
                    <button onClick={onClose} className="px-6 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-300">
                        Cancel
                    </button>
                    <button 
                        onClick={() => handleSubmit(false)} 
                        disabled={submitting || answer.trim().length < 50 || isTimeUp}
                        className="px-8 py-2.5 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg hover:from-orange-600 hover:to-red-700 disabled:opacity-50 transition-all duration-300 font-medium"
                    >
                        {submitting ? (
                            <span className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Submitting...
                            </span>
                        ) : (
                            '✍️ Submit Writing'
                        )}
                    </button>
                </div>
                
                {isTimeUp && (
                    <div className="mt-3 p-3 bg-red-100 dark:bg-red-900/20 rounded-lg text-center">
                        <p className="text-red-700 dark:text-red-400 font-medium">⏰ Time's up! You can no longer edit your writing.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentWritingExercise;



