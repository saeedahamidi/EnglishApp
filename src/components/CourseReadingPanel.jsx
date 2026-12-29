

//components/CourseReadingPanel.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useReading } from '../context/ReadingContext';
import {
  RiBookReadLine,
  RiTimeLine,
  RiSidebarFoldLine,
  RiSidebarUnfoldLine,
  RiFontSize,
  RiBookmarkLine,
  RiBookmarkFill,
  RiPlayCircleLine,
  RiPauseCircleLine,
  RiVolumeUpLine,
  RiEyeLine,
  RiEyeOffLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiQuestionLine,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiEditLine,
  RiSaveLine,
  RiFileCopyLine,
  RiSearchLine,
  RiTranslate,
  RiLightbulbLine,
  RiUserVoiceLine,
  RiSpeedLine,
  RiCloseCircleFill,
  RiFileListLine,
  RiBarChartLine,
  RiStickyNoteLine
} from 'react-icons/ri';

const CourseReadingPanel = ({ lesson, onComplete }) => {
  const {
    currentLesson,
    progress,
    userAnswers,
    vocabulary,
    settings,
    notes,
    updateProgress,
    addVocabulary,
    updateSettings,
    submitAnswer,
    markAsCompleted,
    saveNote,
    setCurrentLesson
  } = useReading();

  const [activeTab, setActiveTab] = useState('reading');
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [showVocabModal, setShowVocabModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [readingSpeed, setReadingSpeed] = useState(1);
  const [showSidebar, setShowSidebar] = useState(true);
  const [lessonNotes, setLessonNotes] = useState('');

  const audioRef = useRef(null);
  const contentRef = useRef(null);

  // Initialize lesson
  useEffect(() => {
    if (lesson) {
      setCurrentLesson(lesson);
      if (!progress[lesson.id]) {
        updateProgress(lesson.id, {
          startedAt: new Date().toISOString(),
          completed: false,
          timeSpent: 0,
          score: 0,
          lastActivity: new Date().toISOString()
        });
      }
      setLessonNotes(notes[lesson.id] || '');
    }
  }, [lesson, progress, notes, setCurrentLesson, updateProgress]);

  // Auto-save progress every 30 seconds
  useEffect(() => {
    if (lesson && progress[lesson.id]) {
      const interval = setInterval(() => {
        updateProgress(lesson.id, {
          timeSpent: (progress[lesson.id].timeSpent || 0) + 30,
          lastActivity: new Date().toISOString()
        });
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [lesson, progress, updateProgress]);

  // Text selection handler
  const handleTextSelect = () => {
    const selection = window.getSelection();
    const text = selection.toString().trim();
    
    if (text.length > 1 && text.length < 50) {
      setSelectedText(text);
      setShowVocabModal(true);
    }
  };

  // Audio playback controls
  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(error => {
          console.error('Audio playback failed:', error);
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Vocabulary management
  const saveVocabulary = (word, definition, notes = '') => {
    addVocabulary({
      id: Date.now().toString(),
      word,
      definition,
      notes,
      sentence: selectedText,
      timestamp: new Date().toISOString(),
      lessonId: lesson.id,
      lessonTitle: lesson.title
    });
    setShowVocabModal(false);
    setSelectedText('');
    window.getSelection().removeAllRanges();
  };

  // Progress tracking
  const handleQuestionAnswer = (questionId, answer) => {
    submitAnswer(lesson.id, questionId, answer);
    
    // Check if all questions are answered
    const allAnswered = lesson.questions?.every(q => 
      userAnswers[lesson.id]?.[q.id] !== undefined
    ) || false;
    
    if (allAnswered && lesson.questions?.length > 0) {
      markAsCompleted(lesson.id);
      onComplete?.();
    }
  };

  // Notes handling
  const handleSaveNotes = () => {
    if (lesson) {
      saveNote(lesson.id, lessonNotes);
    }
  };

  // Responsive sidebar handler
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setShowSidebar(false);
      } else {
        setShowSidebar(true);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <RiBookReadLine className="text-6xl text-blue-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Lesson Selected</h2>
          <p className="text-gray-600">Please choose a reading lesson to begin your learning journey.</p>
        </div>
      </div>
    );
  }

  const currentProgress = progress[lesson.id] || {
    startedAt: new Date().toISOString(),
    completed: false,
    timeSpent: 0,
    score: 0
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <ReadingHeader 
        lesson={lesson}
        progress={currentProgress}
        settings={settings}
        onSettingsChange={updateSettings}
        showSidebar={showSidebar}
        onToggleSidebar={() => setShowSidebar(!showSidebar)}
      />

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Main Content */}
          <div className={`flex-1 transition-all duration-300 ${showSidebar ? 'lg:mr-80' : ''}`}>
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              {/* Reading Content */}
              <ReadingContent 
                ref={contentRef}
                lesson={lesson}
                settings={settings}
                showTranslation={showTranslation}
                onTextSelect={handleTextSelect}
              />

              {/* Interactive Controls */}
              <ReadingControls 
                settings={settings}
                onSettingsChange={updateSettings}
                showTranslation={showTranslation}
                onShowTranslationChange={setShowTranslation}
                isPlaying={isPlaying}
                onPlaybackToggle={togglePlayback}
                readingSpeed={readingSpeed}
                onReadingSpeedChange={setReadingSpeed}
                audioUrl={lesson.audioUrl}
              />

              {/* Questions Section */}
              {lesson.questions && lesson.questions.length > 0 && (
                <QuestionsSection 
                  questions={lesson.questions}
                  userAnswers={userAnswers[lesson.id] || {}}
                  onAnswer={handleQuestionAnswer}
                />
              )}
            </div>
          </div>

          {/* Sidebar */}
          {showSidebar && (
            <ReadingSidebar 
              vocabulary={vocabulary.filter(v => v.lessonId === lesson.id)}
              lessonVocabulary={lesson.vocabulary || []}
              progress={currentProgress}
              onClose={() => setShowSidebar(false)}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              notes={lessonNotes}
              onNotesChange={setLessonNotes}
              onSaveNotes={handleSaveNotes}
            />
          )}
        </div>
      </div>

      {/* Vocabulary Modal */}
      {showVocabModal && (
        <VocabularyModal 
          selectedText={selectedText}
          onSave={saveVocabulary}
          onClose={() => {
            setShowVocabModal(false);
            setSelectedText('');
            window.getSelection().removeAllRanges();
          }}
        />
      )}

      {/* Audio Element */}
      {lesson.audioUrl && (
        <audio
          ref={audioRef}
          src={lesson.audioUrl}
          onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
          onEnded={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          playbackRate={readingSpeed}
        />
      )}
    </div>
  );
};

// Sub-components
const ReadingHeader = ({ lesson, progress, settings, onSettingsChange, showSidebar, onToggleSidebar }) => {
  const fontSizeClasses = {
    small: 'text-base',
    medium: 'text-lg',
    large: 'text-xl'
  };

  return (
    <header className="bg-white shadow-lg border-b sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <RiBookReadLine className="text-2xl text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-gray-900 truncate">{lesson.title}</h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-gray-600 flex-wrap">
                <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full text-xs font-medium shadow-sm">
                  {lesson.level}
                </span>
                <span className="flex items-center gap-1 whitespace-nowrap">
                  <RiTimeLine className="flex-shrink-0" />
                  {lesson.estimatedReadTime} min read
                </span>
                <span className="text-gray-500 whitespace-nowrap">
                  {lesson.wordCount} words
                </span>
                {lesson.category && (
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">
                    {lesson.category}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            {/* Font Size Controls */}
            <div className="hidden sm:flex items-center gap-1 bg-gray-100 rounded-xl p-1">
              {['small', 'medium', 'large'].map(size => (
                <button
                  key={size}
                  onClick={() => onSettingsChange({ fontSize: size })}
                  className={`p-2 rounded-lg text-sm font-medium transition-all ${
                    settings.fontSize === size
                      ? 'bg-white text-blue-600 shadow-md transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                  }`}
                  title={`Font size: ${size}`}
                >
                  <span className={fontSizeClasses[size]}>A</span>
                </button>
              ))}
            </div>

            {/* Toggle Sidebar */}
            <button
              onClick={onToggleSidebar}
              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all duration-200 lg:hidden shadow-sm"
            >
              {showSidebar ? <RiSidebarFoldLine className="text-xl" /> : <RiSidebarUnfoldLine className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        {progress && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span className="font-medium">Your Progress</span>
              <span className="font-semibold">{Math.round(progress.score)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
              <div 
                className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${progress.score}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Started: {new Date(progress.startedAt).toLocaleDateString()}</span>
              <span>Time spent: {Math.floor(progress.timeSpent / 60)}m {progress.timeSpent % 60}s</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

const ReadingContent = React.forwardRef(({ lesson, settings, showTranslation, onTextSelect }, ref) => {
  const fontSizeClasses = {
    small: 'text-base',
    medium: 'text-lg',
    large: 'text-xl'
  };

  const lineHeightClasses = {
    normal: 'leading-normal',
    relaxed: 'leading-relaxed',
    loose: 'leading-loose'
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Article Meta */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-8 flex-wrap">
        {lesson.tags?.map(tag => (
          <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
            #{tag}
          </span>
        ))}
      </div>

      {/* Reading Content */}
      <article 
        ref={ref}
        className={`${fontSizeClasses[settings.fontSize]} ${lineHeightClasses[settings.lineHeight]} ${
          settings.fontFamily === 'serif' ? 'font-serif' : 'font-sans'
        } text-gray-800 max-w-none`}
        onMouseUp={onTextSelect}
      >
        <div className="space-y-6">
          {lesson.content && lesson.content.split('\n\n').map((paragraph, index) => (
            paragraph.trim() && (
              <p key={index} className="text-justify selection:bg-blue-200 selection:text-blue-900">
                {paragraph}
              </p>
            )
          ))}
        </div>

        {/* Translation Toggle (for bilingual texts) */}
        {showTranslation && lesson.translation && (
          <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-r-2xl">
            <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <RiTranslate className="text-lg" />
              Translation
            </h3>
            <div className="text-blue-800 leading-relaxed space-y-3">
              {lesson.translation.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
});

const ReadingControls = ({
  settings,
  onSettingsChange,
  showTranslation,
  onShowTranslationChange,
  isPlaying,
  onPlaybackToggle,
  readingSpeed,
  onReadingSpeedChange,
  audioUrl
}) => (
  <div className="border-t bg-gradient-to-r from-gray-50 to-blue-50 p-6">
    <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Text-to-Speech Controls */}
        {audioUrl && (
          <button
            onClick={onPlaybackToggle}
            className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            {isPlaying ? (
              <RiPauseCircleLine className="text-xl" />
            ) : (
              <RiPlayCircleLine className="text-xl" />
            )}
            <span className="font-semibold">{isPlaying ? 'Pause' : 'Listen'}</span>
          </button>
        )}

        {/* Reading Speed */}
        {audioUrl && (
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg shadow-sm">
            <RiSpeedLine className="text-gray-600 text-lg" />
            <select
              value={readingSpeed}
              onChange={(e) => onReadingSpeedChange(parseFloat(e.target.value))}
              className="border-0 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 text-sm font-medium"
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>
            </select>
          </div>
        )}

        {/* Translation Toggle */}
        <button
          onClick={() => onShowTranslationChange(!showTranslation)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 border-2 ${
            showTranslation
              ? 'bg-green-50 text-green-700 border-green-300 shadow-sm'
              : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:shadow-md'
          }`}
        >
          {showTranslation ? <RiEyeLine className="text-lg" /> : <RiEyeOffLine className="text-lg" />}
          <span className="font-medium">Translation</span>
        </button>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        {/* Font Family */}
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
          <RiFontSize className="text-gray-600" />
          <select
            value={settings.fontFamily}
            onChange={(e) => onSettingsChange({ fontFamily: e.target.value })}
            className="border-0 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 text-sm font-medium"
          >
            <option value="sans">Sans Serif</option>
            <option value="serif">Serif</option>
          </select>
        </div>

        {/* Line Height */}
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
          <RiFileListLine className="text-gray-600" />
          <select
            value={settings.lineHeight}
            onChange={(e) => onSettingsChange({ lineHeight: e.target.value })}
            className="border-0 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 text-sm font-medium"
          >
            <option value="normal">Compact</option>
            <option value="relaxed">Comfortable</option>
            <option value="loose">Spacious</option>
          </select>
        </div>
      </div>
    </div>
  </div>
);

const QuestionsSection = ({ questions, userAnswers, onAnswer }) => (
  <div className="border-t p-6 lg:p-8 bg-gradient-to-br from-white to-gray-50">
    <div className="flex items-center gap-3 mb-8">
      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
        <RiQuestionLine className="text-2xl text-white" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Comprehension Check</h2>
        <p className="text-gray-600 mt-1">Test your understanding of the reading material</p>
      </div>
      <span className="ml-auto bg-blue-100 text-blue-800 px-3 py-2 rounded-full text-sm font-semibold">
        {Object.keys(userAnswers).length}/{questions.length} Answered
      </span>
    </div>

    <div className="space-y-6">
      {questions.map((question, index) => (
        <QuestionItem
          key={question.id}
          question={question}
          index={index}
          userAnswer={userAnswers[question.id]}
          onAnswer={onAnswer}
        />
      ))}
    </div>

    {Object.keys(userAnswers).length === questions.length && (
      <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-emerald-100 rounded-2xl border border-green-200">
        <div className="flex items-center gap-3">
          <RiCheckboxCircleLine className="text-3xl text-green-600" />
          <div>
            <h3 className="font-semibold text-green-800 text-lg">All Questions Completed!</h3>
            <p className="text-green-700 mt-1">Great job! You've answered all comprehension questions.</p>
          </div>
        </div>
      </div>
    )}
  </div>
);

const QuestionItem = ({ question, index, userAnswer, onAnswer }) => {
  const [selectedOption, setSelectedOption] = useState(userAnswer);

  const handleAnswer = (answer) => {
    setSelectedOption(answer);
    onAnswer(question.id, answer);
  };

  const isCorrect = selectedOption === question.correctAnswer;
  const hasAnswered = userAnswer !== undefined;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300">
      <div className="flex items-start gap-4 mb-6">
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-md">
          {index + 1}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 text-lg mb-4 leading-relaxed">{question.question}</h3>
          
          {question.type === 'multiple-choice' && (
            <div className="space-y-3">
              {question.options.map((option, optIndex) => (
                <label
                  key={optIndex}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    selectedOption === optIndex
                      ? isCorrect
                        ? 'border-green-500 bg-green-50 shadow-md transform scale-105'
                        : 'border-red-500 bg-red-50 shadow-md transform scale-105'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md'
                  } ${hasAnswered ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={optIndex}
                    checked={selectedOption === optIndex}
                    onChange={() => !hasAnswered && handleAnswer(optIndex)}
                    disabled={hasAnswered}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className={`flex-1 font-medium ${
                    selectedOption === optIndex
                      ? isCorrect ? 'text-green-800' : 'text-red-800'
                      : 'text-gray-700'
                  }`}>
                    {option}
                  </span>
                  {hasAnswered && selectedOption === optIndex && (
                    isCorrect ? (
                      <RiCheckboxCircleLine className="text-2xl text-green-500 flex-shrink-0" />
                    ) : (
                      <RiCloseCircleLine className="text-2xl text-red-500 flex-shrink-0" />
                    )
                  )}
                  {hasAnswered && optIndex === question.correctAnswer && selectedOption !== optIndex && (
                    <RiCheckboxCircleLine className="text-2xl text-green-500 flex-shrink-0" />
                  )}
                </label>
              ))}
            </div>
          )}

          {question.type === 'true-false' && (
            <div className="grid grid-cols-2 gap-4">
              {[true, false].map(value => (
                <label
                  key={value}
                  className={`flex-1 text-center p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    selectedOption === value
                      ? isCorrect
                        ? 'border-green-500 bg-green-50 shadow-md transform scale-105'
                        : 'border-red-500 bg-red-50 shadow-md transform scale-105'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-md'
                  } ${hasAnswered ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={value}
                    checked={selectedOption === value}
                    onChange={() => !hasAnswered && handleAnswer(value)}
                    disabled={hasAnswered}
                    className="hidden"
                  />
                  <span className={`text-lg font-bold ${
                    selectedOption === value
                      ? isCorrect ? 'text-green-800' : 'text-red-800'
                      : 'text-gray-700'
                  }`}>
                    {value ? 'TRUE' : 'FALSE'}
                  </span>
                </label>
              ))}
            </div>
          )}

          {hasAnswered && question.explanation && (
            <div className={`mt-6 p-5 rounded-xl border-2 ${
              isCorrect 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <RiLightbulbLine className={`text-2xl ${isCorrect ? 'text-green-600' : 'text-red-600'}`} />
                <span className={`font-bold text-lg ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                  {isCorrect ? 'Correct! 🎉' : 'Explanation'}
                </span>
              </div>
              <p className={isCorrect ? 'text-green-700 leading-relaxed' : 'text-red-700 leading-relaxed'}>
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ReadingSidebar = ({ 
  vocabulary, 
  lessonVocabulary, 
  progress, 
  onClose, 
  activeTab, 
  onTabChange,
  notes,
  onNotesChange,
  onSaveNotes
}) => (
  <aside className="w-full lg:w-80 bg-white border-l lg:h-[calc(100vh-80px)] lg:sticky lg:top-20 overflow-y-auto shadow-2xl">
    <div className="p-6 border-b bg-gradient-to-r from-gray-50 to-white">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-xl text-gray-900">Study Tools</h3>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors lg:hidden"
        >
          <RiCloseCircleFill className="text-xl text-gray-500" />
        </button>
      </div>

      <div className="flex bg-gray-100 rounded-2xl p-1">
        {[
          { id: 'vocabulary', name: 'Vocabulary', icon: RiBookmarkLine },
          { id: 'progress', name: 'Progress', icon: RiBarChartLine },
          { id: 'notes', name: 'Notes', icon: RiStickyNoteLine }
        ].map(tab => (
          <button
            key={tab.id}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-white text-blue-600 shadow-md transform scale-105'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => onTabChange(tab.id)}
          >
            <tab.icon className="text-lg" />
            <span className="hidden sm:inline">{tab.name}</span>
          </button>
        ))}
      </div>
    </div>

    <div className="p-6">
      {activeTab === 'vocabulary' && (
        <VocabularyTab 
          vocabulary={vocabulary}
          lessonVocabulary={lessonVocabulary}
        />
      )}
      
      {activeTab === 'progress' && (
        <ProgressTab progress={progress} />
      )}
      
      {activeTab === 'notes' && (
        <NotesTab 
          notes={notes}
          onNotesChange={onNotesChange}
          onSaveNotes={onSaveNotes}
        />
      )}
    </div>
  </aside>
);

const VocabularyTab = ({ vocabulary, lessonVocabulary }) => (
  <div className="space-y-8">
    {/* Lesson Vocabulary */}
    <div>
      <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <RiBookmarkLine className="text-blue-600 text-lg" />
        </div>
        Lesson Vocabulary
      </h4>
      <div className="space-y-3">
        {lessonVocabulary.map((item, index) => (
          <div key={index} className="p-4 bg-blue-50 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
            <div className="font-bold text-blue-900 text-lg">{item.word}</div>
            <div className="text-blue-800 mt-2 leading-relaxed">{item.definition}</div>
            {item.example && (
              <div className="text-blue-700 italic mt-3 p-3 bg-blue-100 rounded-lg text-sm">
                "{item.example}"
              </div>
            )}
          </div>
        ))}
      </div>
    </div>

    {/* My Vocabulary */}
    <div>
      <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
          <RiBookmarkFill className="text-green-600 text-lg" />
        </div>
        My Saved Words 
        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-bold">
          {vocabulary.length}
        </span>
      </h4>
      {vocabulary.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          <RiBookmarkLine className="text-4xl mx-auto mb-3 opacity-50" />
          <p className="font-medium text-gray-600">No words saved yet</p>
          <p className="text-sm text-gray-500 mt-2">Highlight text while reading to save vocabulary</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {vocabulary.map((item) => (
            <div key={item.id} className="p-4 bg-green-50 rounded-xl border border-green-200 hover:shadow-md transition-all">
              <div className="font-bold text-green-900 text-lg">{item.word}</div>
              <div className="text-green-800 mt-2 leading-relaxed">{item.definition}</div>
              {item.notes && (
                <div className="text-green-700 mt-2 text-sm bg-green-100 p-2 rounded-lg">
                  {item.notes}
                </div>
              )}
              {item.sentence && (
                <div className="text-green-600 italic mt-3 p-2 bg-green-100 rounded text-xs">
                  "{item.sentence}"
                </div>
              )}
              <div className="text-xs text-green-500 mt-2">
                Saved on {new Date(item.timestamp).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

const ProgressTab = ({ progress }) => (
  <div className="space-y-8">
    <div className="text-center">
      <div className="relative inline-block">
        <div className="w-32 h-32 rounded-full bg-gradient-to-r from-green-400 to-blue-500 p-1">
          <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
            <span className="text-3xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              {Math.round(progress.score)}%
            </span>
          </div>
        </div>
        <div className="absolute inset-0 rounded-full border-8 border-transparent border-t-green-400 border-r-blue-500 -rotate-45"></div>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mt-4">Your Progress</h3>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div className="bg-blue-50 p-4 rounded-2xl text-center">
        <div className="text-2xl font-bold text-blue-600">{Math.floor(progress.timeSpent / 60)}</div>
        <div className="text-blue-800 text-sm font-medium">Minutes</div>
      </div>
      <div className="bg-green-50 p-4 rounded-2xl text-center">
        <div className="text-2xl font-bold text-green-600">{Math.round(progress.score)}</div>
        <div className="text-green-800 text-sm font-medium">Score</div>
      </div>
    </div>

    <div>
      <h4 className="font-bold text-gray-900 mb-3">Completion Status</h4>
      <div className="w-full bg-gray-200 rounded-full h-4 shadow-inner">
        <div 
          className="bg-gradient-to-r from-green-500 to-green-600 h-4 rounded-full transition-all duration-1000 shadow-md"
          style={{ width: `${progress.score}%` }}
        />
      </div>
      <div className="flex justify-between text-sm text-gray-600 mt-2">
        <span>Started</span>
        <span>{new Date(progress.startedAt).toLocaleDateString()}</span>
      </div>
    </div>

    {progress.completed && (
      <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-100 rounded-2xl border border-green-200 text-center">
        <RiCheckboxCircleLine className="text-3xl text-green-600 mx-auto mb-2" />
        <div className="font-bold text-green-800">Lesson Completed! 🎉</div>
        <div className="text-green-700 text-sm mt-1">
          {progress.completedAt && `on ${new Date(progress.completedAt).toLocaleDateString()}`}
        </div>
      </div>
    )}
  </div>
);

const NotesTab = ({ notes, onNotesChange, onSaveNotes }) => (
  <div className="space-y-6">
    <div className="text-center">
      <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
        <RiStickyNoteLine className="text-2xl text-yellow-600" />
      </div>
      <h3 className="text-xl font-bold text-gray-900">My Notes</h3>
      <p className="text-gray-600 text-sm mt-1">Take notes while reading</p>
    </div>

    <div className="space-y-4">
      <textarea
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder="Write your notes here... You can add vocabulary, key points, questions, or anything else you want to remember."
        rows={12}
        className="w-full border-2 border-gray-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all duration-200"
      />
      <button 
        onClick={onSaveNotes}
        className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
      >
        <RiSaveLine className="text-lg" />
        Save Notes
      </button>
    </div>

    {notes && (
      <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
        <div className="flex items-center gap-2 text-blue-800 text-sm">
          <RiLightbulbLine />
          <span className="font-medium">Tip:</span>
          <span>Your notes are automatically saved locally</span>
        </div>
      </div>
    )}
  </div>
);

const VocabularyModal = ({ selectedText, onSave, onClose }) => {
  const [definition, setDefinition] = useState('');
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    if (definition.trim()) {
      onSave(selectedText, definition.trim(), notes.trim());
      setDefinition('');
      setNotes('');
    }
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl transform transition-all duration-300 scale-100">
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <RiBookmarkLine className="text-blue-600 text-lg" />
            </div>
            Save Vocabulary
          </h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <RiCloseCircleFill className="text-2xl text-gray-500 hover:text-gray-700" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Selected Text
            </label>
            <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-2xl text-yellow-800 font-medium text-lg">
              "{selectedText}"
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Definition *
            </label>
            <textarea
              value={definition}
              onChange={(e) => setDefinition(e.target.value)}
              rows={3}
              className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
              placeholder="Enter the meaning or definition of this word/phrase..."
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Personal Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
              placeholder="Add your own notes, examples, or memory tips..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-3xl">
          <button
            onClick={onClose}
            className="px-6 py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!definition.trim()}
            className="flex items-center gap-3 px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
          >
            <RiSaveLine className="text-lg" />
            Save to Vocabulary
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseReadingPanel;