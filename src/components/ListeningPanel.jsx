// src/components/ListeningPanel.jsx  ا
import React, { useState, useEffect } from 'react';
import { useListening } from '../context/ListeningContext';

const BASE_URL = 'https://englishapp-bf4s.onrender.com';

const ListeningPanel = ({ courseId: propCourseId, lessonId, lesson: propLesson, onLessonCreated }) => {
  const {
    currentLesson,
    isLoading,
    error,
    isPlaying,
    currentTime,
    duration,
    playbackSpeed,
    showTranscript,
    currentQuestionIndex,
    userAnswers,
    quizCompleted,
    quizScore,
    audioRef,
    loadLesson,
    loadLessons,
    setDirectLesson,
    submitQuiz,
    togglePlayPause,
    seekTo,
    changePlaybackSpeed,
    resetLesson,
    createListeningLesson,
    setCurrentQuestionIndex,
    setUserAnswers,
    setShowTranscript
  } = useListening();

  const [activeTab, setActiveTab] = useState('player');
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [localError, setLocalError] = useState(null);
  const [audioLoadAttempted, setAudioLoadAttempted] = useState(false);
  const [newLesson, setNewLesson] = useState({
    title: '',
    description: '',
    level: 'intermediate',
    duration: 0,
    transcript: '',
    audioFile: null,
    questions: [],
    vocabulary: []
  });
  const [currentQuestion, setCurrentQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    type: 'multiple-choice'
  });
  const [currentVocab, setCurrentVocab] = useState({
    word: '',
    meaning: '',
    pronunciation: '',
    example: ''
  });

  // Set lesson directly if propLesson is provided (from course sections)
  useEffect(() => {
    if (propLesson) {
      console.log('📚 Using direct lesson from props:', propLesson.title);
      console.log('📚 Audio URL from props:', propLesson.audioUrl);
      
      // Check if audio URL exists
      if (!propLesson.audioUrl) {
        setLocalError('This lesson has no audio file attached.');
      } else {
        setLocalError(null);
        setAudioLoadAttempted(false);
      }
      
      setDirectLesson(propLesson);
      setActiveTab('player');
    }
  }, [propLesson, setDirectLesson]);

  // Get courseId from multiple sources
  useEffect(() => {
    let courseId = propCourseId;
    
    if (!courseId) {
      courseId = localStorage.getItem('currentCourseId');
    }
    
    if (!courseId) {
      const pathParts = window.location.pathname.split('/');
      const courseIndex = pathParts.indexOf('course');
      if (courseIndex !== -1 && pathParts[courseIndex + 1]) {
        courseId = pathParts[courseIndex + 1];
      }
    }
    
    if (courseId) {
      setActiveCourseId(courseId);
      localStorage.setItem('currentCourseId', courseId);
      if (!propLesson) {
        loadLessons(courseId);
      }
    } else {
      console.error('❌ No courseId found anywhere!');
    }
  }, [propCourseId, loadLessons, propLesson]);

  // Load lesson by ID only if lessonId is valid and no direct lesson
  useEffect(() => {
    if (lessonId && !propLesson) {
      loadLesson(lessonId);
    }
  }, [lessonId, loadLesson, propLesson]);

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (answer) => {
    if (currentLesson?.questions && currentLesson.questions[currentQuestionIndex]) {
      const questionId = currentLesson.questions[currentQuestionIndex].id;
      setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
      setSelectedAnswer(answer);
    }
  };

  const handleNextQuestion = () => {
    if (currentLesson?.questions && currentQuestionIndex < currentLesson.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      const nextQuestionId = currentLesson.questions[currentQuestionIndex + 1]?.id;
      if (nextQuestionId && userAnswers[nextQuestionId] !== undefined) {
        setSelectedAnswer(userAnswers[nextQuestionId]);
      }
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setSelectedAnswer(null);
      const prevQuestionId = currentLesson?.questions[currentQuestionIndex - 1]?.id;
      if (prevQuestionId && userAnswers[prevQuestionId] !== undefined) {
        setSelectedAnswer(userAnswers[prevQuestionId]);
      }
    }
  };

  const handleSubmitQuiz = () => {
    if (submitQuiz) {
      const score = submitQuiz();
      console.log(`Quiz completed with score: ${score}%`);
    }
  };

  const handleCreateLesson = async () => {
    console.log('🎧 handleCreateLesson called');
    console.log('📝 activeCourseId:', activeCourseId);
    
    if (!newLesson.title.trim()) {
      alert('Please enter a lesson title');
      return;
    }
    
    if (!newLesson.audioFile) {
      alert('Please select an audio file');
      return;
    }
    
    if (!activeCourseId) {
      alert('Error: Course ID is missing.');
      return;
    }

    const result = await createListeningLesson({
      title: newLesson.title,
      description: newLesson.description,
      level: newLesson.level,
      duration: newLesson.duration,
      transcript: newLesson.transcript,
      audioFile: newLesson.audioFile,
      questions: newLesson.questions,
      vocabulary: newLesson.vocabulary,
      courseId: activeCourseId,
      sectionId: null
    });

    if (result.success) {
      setShowCreateForm(false);
      setNewLesson({
        title: '',
        description: '',
        level: 'intermediate',
        duration: 0,
        transcript: '',
        audioFile: null,
        questions: [],
        vocabulary: []
      });
      if (onLessonCreated) onLessonCreated();
      alert('Listening lesson created successfully!');
    } else {
      alert('Error creating lesson: ' + result.error);
    }
  };

  const addQuestion = () => {
    if (currentQuestion.text.trim()) {
      setNewLesson(prev => ({
        ...prev,
        questions: [...prev.questions, { 
          ...currentQuestion, 
          id: Date.now().toString(),
          options: currentQuestion.options.filter(opt => opt.trim())
        }]
      }));
      setCurrentQuestion({
        text: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        type: 'multiple-choice'
      });
    }
  };

  const removeQuestion = (index) => {
    setNewLesson(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  const addVocabulary = () => {
    if (currentVocab.word.trim() && currentVocab.meaning.trim()) {
      setNewLesson(prev => ({
        ...prev,
        vocabulary: [...prev.vocabulary, { ...currentVocab }]
      }));
      setCurrentVocab({
        word: '',
        meaning: '',
        pronunciation: '',
        example: ''
      });
    }
  };

  const removeVocabulary = (index) => {
    setNewLesson(prev => ({
      ...prev,
      vocabulary: prev.vocabulary.filter((_, i) => i !== index)
    }));
  };

  // Show error if no audio
  const displayError = error || localError;
  
  // If we have a direct lesson (from course sections) or loaded lesson, show player
  if (currentLesson && !showCreateForm) {
    const currentQuestionData = currentLesson?.questions?.[currentQuestionIndex];
    const currentQuestions = currentLesson?.questions || [];

    return (
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-gradient-to-r from-teal-600 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
              Level: {currentLesson?.level || 'Intermediate'}
            </span>
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
              Duration: {formatTime(currentLesson?.duration || 0)}
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-2">{currentLesson?.title}</h2>
          <p className="text-white/90">{currentLesson?.description}</p>
        </div>

        {/* Audio Player Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="space-y-4">
            {/* Show audio URL for debugging */}
            <div className="text-xs text-gray-500 text-center mb-2">
              Audio file: {currentLesson?.audioUrl || 'Not available'}
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={(e) => seekTo(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                disabled={!currentLesson?.audioUrl}
              />
            </div>

            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => seekTo(Math.max(0, currentTime - 10))}
                className="p-2 hover:bg-gray-100 rounded-full transition text-xl"
                disabled={!currentLesson?.audioUrl}
              >
                ⏪
              </button>
              <button
                onClick={togglePlayPause}
                disabled={!currentLesson?.audioUrl}
                className={`p-4 rounded-full transition shadow-lg text-2xl ${
                  !currentLesson?.audioUrl 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-teal-600 hover:bg-teal-700'
                }`}
              >
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              <button
                onClick={() => seekTo(Math.min(duration, currentTime + 10))}
                className="p-2 hover:bg-gray-100 rounded-full transition text-xl"
                disabled={!currentLesson?.audioUrl}
              >
                ⏩
              </button>
              <select
                value={playbackSpeed}
                onChange={(e) => changePlaybackSpeed(parseFloat(e.target.value))}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                disabled={!currentLesson?.audioUrl}
              >
                <option value="0.5">0.5x</option>
                <option value="0.75">0.75x</option>
                <option value="1">1x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2x</option>
              </select>
            </div>

            {/* Error message */}
            {displayError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                <p className="text-red-600 text-sm">{displayError}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Make sure the audio file exists in the uploads folder.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tabs and other content remain the same */}
        <div className="border-b border-gray-200">
          <nav className="flex gap-4 overflow-x-auto">
            {['player', 'transcript', 'vocabulary', 'quiz'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 font-medium capitalize transition whitespace-nowrap ${
                  activeTab === tab 
                    ? 'text-teal-600 border-b-2 border-teal-600' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'player' && '🎧 Player'}
                {tab === 'transcript' && '📝 Transcript'}
                {tab === 'vocabulary' && '📚 Vocabulary'}
                {tab === 'quiz' && '✓ Quiz'}
              </button>
            ))}
          </nav>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 min-h-[400px]">
          {activeTab === 'player' && (
            <div className="bg-teal-50 rounded-lg p-4">
              <h3 className="font-semibold text-teal-900 mb-2">💡 Listening Tips</h3>
              <ul className="space-y-2 text-teal-800">
                <li>• Listen first without reading the transcript</li>
                <li>• Try to understand the main idea</li>
                <li>• Use slower speed if needed</li>
                <li>• Take notes of key words</li>
              </ul>
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800">Full Transcript</h3>
              <div className="bg-gray-50 rounded-lg p-6 max-h-96 overflow-y-auto">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {currentLesson?.transcript || 'No transcript available for this lesson.'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'vocabulary' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800">Key Vocabulary</h3>
              <div className="grid gap-4">
                {currentLesson?.vocabulary && currentLesson.vocabulary.length > 0 ? (
                  currentLesson.vocabulary.map((vocab, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="text-lg font-semibold text-teal-600">{vocab.word}</h4>
                          <p className="text-sm text-gray-500">{vocab.pronunciation}</p>
                        </div>
                        <button
                          onClick={() => {
                            const utterance = new SpeechSynthesisUtterance(vocab.word);
                            utterance.lang = 'en-US';
                            window.speechSynthesis.speak(utterance);
                          }}
                          className="px-3 py-1 bg-teal-100 text-teal-600 rounded-lg text-sm hover:bg-teal-200 transition"
                        >
                          🔊 Listen
                        </button>
                      </div>
                      <p className="text-gray-700 mb-2">{vocab.meaning}</p>
                      {vocab.example && (
                        <p className="text-gray-600 italic">Example: "{vocab.example}"</p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No vocabulary added for this lesson yet.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'quiz' && !quizCompleted && currentQuestions.length > 0 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800">Comprehension Quiz</h3>
                <span className="text-sm text-gray-500">
                  Question {currentQuestionIndex + 1} of {currentQuestions.length}
                </span>
              </div>

              {currentQuestionData && (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <p className="text-lg font-medium text-gray-800 mb-6">
                      {currentQuestionData.text}
                    </p>
                    <div className="space-y-3">
                      {currentQuestionData.options && currentQuestionData.options.map((option, idx) => (
                        <label
                          key={idx}
                          className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition ${
                            selectedAnswer === option
                              ? 'border-teal-500 bg-teal-50'
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="quiz-question"
                            value={option}
                            checked={selectedAnswer === option}
                            onChange={() => handleAnswerSelect(option)}
                            className="w-4 h-4 text-teal-600"
                          />
                          <span className="text-gray-700">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between gap-4">
                    <button
                      onClick={handlePrevQuestion}
                      disabled={currentQuestionIndex === 0}
                      className={`px-6 py-2 rounded-lg transition ${
                        currentQuestionIndex === 0
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-gray-600 text-white hover:bg-gray-700'
                      }`}
                    >
                      Previous
                    </button>
                    {currentQuestionIndex === currentQuestions.length - 1 ? (
                      <button
                        onClick={handleSubmitQuiz}
                        className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
                      >
                        Submit Quiz
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
                      >
                        Next Question
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'quiz' && quizCompleted && (
            <div className="text-center py-8">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 mb-4">
                  <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Quiz Completed!</h3>
                <p className="text-gray-600 mb-4">Your score: {Math.round(quizScore)}%</p>
                <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
                  <div 
                    className="bg-green-600 rounded-full h-4 transition-all duration-500"
                    style={{ width: `${quizScore}%` }}
                  />
                </div>
                {quizScore >= 70 ? (
                  <p className="text-green-600">🎉 Great job! You've mastered this lesson!</p>
                ) : (
                  <p className="text-yellow-600">📝 Try listening again and review the transcript!</p>
                )}
              </div>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => {
                    resetLesson();
                    setActiveTab('player');
                  }}
                  className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
                >
                  Practice Again
                </button>
                <button
                  onClick={() => setActiveTab('transcript')}
                  className="px-6 py-2 border border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition"
                >
                  Review Transcript
                </button>
              </div>
            </div>
          )}

          {activeTab === 'quiz' && currentQuestions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No quiz questions available for this lesson.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading && !showCreateForm && !propLesson) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading listening lesson...</p>
        </div>
      </div>
    );
  }

  // No lesson selected - show create form or selection screen
  if (!currentLesson && !showCreateForm && !propLesson) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center">
          <div className="text-6xl mb-4">🎧</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Listening Lesson Selected</h3>
          <p className="text-gray-600 mb-6">Choose a listening lesson from the list or create a new one.</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            + Create New Listening Lesson
          </button>
        </div>
      </div>
    );
  }

  // Create form view (keep existing)
  if (showCreateForm) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Create New Listening Lesson</h2>
          <button
            onClick={() => setShowCreateForm(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lesson Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newLesson.title}
                onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="e.g., Daily Routine Listening"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Level
              </label>
              <select
                value={newLesson.level}
                onChange={(e) => setNewLesson({ ...newLesson, level: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newLesson.description}
              onChange={(e) => setNewLesson({ ...newLesson, description: e.target.value })}
              rows="2"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              placeholder="Brief description of this listening lesson..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (seconds)
              </label>
              <input
                type="number"
                value={newLesson.duration}
                onChange={(e) => setNewLesson({ ...newLesson, duration: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="e.g., 180"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Audio File <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => setNewLesson({ ...newLesson, audioFile: e.target.files[0] })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
              {newLesson.audioFile && (
                <p className="text-sm text-green-600 mt-1">Selected: {newLesson.audioFile.name}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transcript
            </label>
            <textarea
              value={newLesson.transcript}
              onChange={(e) => setNewLesson({ ...newLesson, transcript: e.target.value })}
              rows="6"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 font-mono text-sm"
              placeholder="Full transcript of the audio content..."
            />
          </div>

          {/* Vocabulary Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Vocabulary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                value={currentVocab.word}
                onChange={(e) => setCurrentVocab({ ...currentVocab, word: e.target.value })}
                placeholder="Word"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={currentVocab.meaning}
                onChange={(e) => setCurrentVocab({ ...currentVocab, meaning: e.target.value })}
                placeholder="Meaning"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={currentVocab.pronunciation}
                onChange={(e) => setCurrentVocab({ ...currentVocab, pronunciation: e.target.value })}
                placeholder="Pronunciation"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={currentVocab.example}
                onChange={(e) => setCurrentVocab({ ...currentVocab, example: e.target.value })}
                placeholder="Example sentence"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
            </div>
            
            <button
              onClick={addVocabulary}
              className="mb-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              + Add Vocabulary
            </button>

            {newLesson.vocabulary.length > 0 && (
              <div className="space-y-2 mt-4">
                <h4 className="font-medium text-gray-700">Added Vocabulary:</h4>
                {newLesson.vocabulary.map((vocab, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                    <div>
                      <span className="font-semibold">{vocab.word}</span>
                      <span className="text-gray-600 ml-2">- {vocab.meaning}</span>
                    </div>
                    <button
                      onClick={() => removeVocabulary(idx)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Questions Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Comprehension Questions</h3>
            
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question Text
                </label>
                <input
                  type="text"
                  value={currentQuestion.text}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, text: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="What is the main topic of the conversation?"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Options
                </label>
                <input
                  type="text"
                  value={currentQuestion.options.join(', ')}
                  onChange={(e) => setCurrentQuestion({ 
                    ...currentQuestion, 
                    options: e.target.value.split(',').map(opt => opt.trim())
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="Option 1, Option 2, Option 3, Option 4"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correct Answer
                </label>
                <input
                  type="text"
                  value={currentQuestion.correctAnswer}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, correctAnswer: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="Correct answer"
                />
              </div>

              <button
                onClick={addQuestion}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Question
              </button>
            </div>

            {newLesson.questions.length > 0 && (
              <div className="space-y-3 mt-4">
                <h4 className="font-medium text-gray-700">Added Questions:</h4>
                {newLesson.questions.map((q, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium">{idx + 1}. {q.text}</p>
                        <p className="text-sm text-green-600">Answer: {q.correctAnswer}</p>
                      </div>
                      <button
                        onClick={() => removeQuestion(idx)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateLesson}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              Create Lesson
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback
  return null;
};

export default ListeningPanel;


