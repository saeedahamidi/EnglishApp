


import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSpeaking } from '../context/SpeakingContext';

const CourseSpeakingPanel = ({ speakingTopics = [], enrolled = false }) => {
  const { 
    selectedTopic, 
    setSelectedTopic, 
    currentLevel, 
    setCurrentLevel,
    isRecording, 
    recordedAudio, 
    timeLeft, 
    score, 
    scoreBreakdown,
    practiceCompleted,
    transcript,
    interimTranscript,
    isListening,
    startRecording, 
    stopRecording, 
    setRecordedAudio,
    setScore,
    setScoreBreakdown,
    completePractice,
    resetPractice,
    addToHistory,
    calculateAdvancedScore,
    getAnalytics,
    clearTopic
  } = useSpeaking();

  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [showDetailedFeedback, setShowDetailedFeedback] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [localTimeLeft, setLocalTimeLeft] = useState(0);
  const timerRef = useRef(null);
  const recordingTimerRef = useRef(null);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Initialize time when topic is selected
  useEffect(() => {
    if (selectedTopic && selectedTopic.duration) {
      setLocalTimeLeft(selectedTopic.duration);
    } else {
      setLocalTimeLeft(0);
    }
  }, [selectedTopic]);

  const handleStartRecording = async () => {
    if (!enrolled) {
      alert('Please enroll in this course to access speaking practice.');
      return;
    }

    // بررسی وجود selectedTopic
    if (!selectedTopic) {
      alert('No topic selected. Please select a topic first.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        } 
      });
      
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudio(audioUrl);
        
        // Calculate score based on actual performance
        const { overallScore, breakdown } = calculateAdvancedScore();
        setScore(overallScore);
        setScoreBreakdown(breakdown);
        
        // Add to history
        const analytics = getAnalytics();
        addToHistory({
          topic: selectedTopic?.title || 'Unknown Topic',
          level: selectedTopic?.level || 'beginner',
          score: overallScore,
          breakdown,
          date: new Date().toISOString(),
          duration: recordingTime,
          audioUrl: audioUrl,
          analytics: analytics
        });
        
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start(1000);
      setMediaRecorder(recorder);
      setAudioChunks(chunks);
      startRecording();
      setLocalTimeLeft(selectedTopic.duration || 120);
      setRecordingTime(0);
      
      // Start recording timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check your permissions.');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      stopRecording();
      completePractice();
      
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleTryAgain = () => {
    resetPractice();
    if (selectedTopic) {
      setLocalTimeLeft(selectedTopic.duration || 120);
    }
    setRecordingTime(0);
    setShowDetailedFeedback(false);
  };

  const handleNextTopic = () => {
    // استفاده از clearTopic به جای setSelectedTopic(null)
    clearTopic();
    setRecordingTime(0);
    setShowDetailedFeedback(false);
  };

  const handleShowDetailedFeedback = () => {
    setShowDetailedFeedback(prev => !prev);
  };

  // Timer effect - استفاده از state محلی
  useEffect(() => {
    if (isRecording && localTimeLeft > 0) {
      timerRef.current = setInterval(() => {
        setLocalTimeLeft(prev => {
          if (prev <= 1) {
            handleStopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (!isRecording && timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording, localTimeLeft]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

const renderDetailedFeedback = useCallback(() => {
  const analytics = getAnalytics();
  
  console.log('Rendering feedback, analytics:', analytics);
  
  return (
    <div className="space-y-6">
      {/* Detailed Feedback */}
      {analytics.detailedFeedback && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200">
          <p className="text-blue-800 dark:text-blue-300 text-center font-medium">
            {analytics.detailedFeedback}
          </p>
        </div>
      )}

      {/* Score Breakdown */}
      {scoreBreakdown && Object.values(scoreBreakdown).some(v => v > 0) && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border p-6">
          <h3 className="text-xl font-bold text-center mb-4">📊 Score Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(scoreBreakdown).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize">{key}</span>
                  <span>{value}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={`rounded-full h-2 transition-all ${value >= 80 ? 'bg-green-500' : value >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grammar Errors */}
      {analytics.grammarErrors && analytics.grammarErrors.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 p-6">
          <h3 className="text-lg font-bold text-red-800 mb-3">📝 Grammar Corrections</h3>
          {analytics.grammarErrors.map((error, idx) => (
            <div key={idx} className="mb-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-red-700">❌ <span className="line-through">{error.original}</span></p>
              <p className="text-green-700 mt-1">✅ {error.correction}</p>
              <p className="text-gray-600 text-sm mt-1">💡 {error.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Corrected Version */}
      {analytics.correctedText && analytics.correctedText !== analytics.transcript && (
        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 p-6">
          <h3 className="text-lg font-bold text-green-800 mb-2">✨ Corrected Version</h3>
          <p className="text-green-700 leading-relaxed">{analytics.correctedText}</p>
        </div>
      )}

      {/* Pronunciation Issues */}
      {analytics.pronunciationIssues && analytics.pronunciationIssues.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 p-6">
          <h3 className="text-lg font-bold text-yellow-800 mb-3">🗣️ Pronunciation Practice</h3>
          {analytics.pronunciationIssues.map((issue, idx) => (
            <div key={idx} className="mb-2 text-yellow-700">
              • <span className="font-bold">{issue.word}</span> - {issue.tip}
            </div>
          ))}
        </div>
      )}

      {/* Vocabulary Suggestions */}
      {analytics.vocabularySuggestions && analytics.vocabularySuggestions.length > 0 && (
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 p-6">
          <h3 className="text-lg font-bold text-purple-800 mb-3">📚 Vocabulary Tips</h3>
          <ul className="space-y-1">
            {analytics.vocabularySuggestions.map((suggestion, idx) => (
              <li key={idx} className="text-purple-700">• {suggestion}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Original Transcript */}
      {analytics.transcript && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
          <h3 className="font-semibold mb-2">🎙️ Your Response</h3>
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{analytics.transcript}</p>
          <div className="mt-3 text-sm text-gray-500">
            📊 {analytics.wordCount} words • ⏱️ {analytics.actualSpeakingTime} seconds
          </div>
        </div>
      )}
    </div>
  );
}, [getAnalytics, scoreBreakdown]);



  // Handle case when no speaking topics are available
  if (!speakingTopics || speakingTopics.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-6xl mb-4">🎤</div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          No Speaking Topics Available
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          This course doesn't have any speaking practice topics yet.
        </p>
      </div>
    );
  }

  // Group topics by level
  const topicsByLevel = {
    beginner: speakingTopics.filter(topic => topic.level === 'beginner'),
    intermediate: speakingTopics.filter(topic => topic.level === 'intermediate'),
    advanced: speakingTopics.filter(topic => topic.level === 'advanced')
  };

  // اگر selectedTopic وجود ندارد، صفحه انتخاب topic را نشان بده
  if (!selectedTopic) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-6">
          <h2 className="text-2xl font-bold mb-2">🎤 Speaking Practice</h2>
          <p className="text-purple-100">
            Improve your speaking skills with timed exercises and instant feedback
          </p>
        </div>

        <div className="space-y-8">
          {/* Level Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { level: 'beginner', label: 'Beginner', color: 'green', icon: '🌱' },
              { level: 'intermediate', label: 'Intermediate', color: 'blue', icon: '🚀' },
              { level: 'advanced', label: 'Advanced', color: 'purple', icon: '🏆' }
            ].map(({ level, label, color, icon }) => (
              <div
                key={level}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border-2 border-gray-300 dark:border-gray-600 p-6 text-center cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105"
                onClick={() => setCurrentLevel(level)}
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-2xl">{icon}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {label}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {topicsByLevel[level]?.length || 0} speaking topics
                </p>
                <div className="text-blue-600 dark:text-blue-400 font-semibold">
                  Start Practice →
                </div>
              </div>
            ))}
          </div>

          {/* Topics by Level */}
          {currentLevel && topicsByLevel[currentLevel] && topicsByLevel[currentLevel].length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white capitalize">
                  {currentLevel} Level Topics
                </h3>
                <button
                  onClick={() => setCurrentLevel(null)}
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  ← Back to Levels
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topicsByLevel[currentLevel].map((topic, index) => (
                  <div
                    key={topic.id || index}
                    className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                    onClick={() => setSelectedTopic(topic)}
                  >
                    <h4 className="font-medium text-gray-900 dark:text-white">{topic.title}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 line-clamp-2">
                      {topic.question}
                    </p>
                    <div className="flex justify-between items-center mt-3 text-xs text-gray-500 dark:text-gray-400">
                      <span>⏱️ {Math.floor(topic.duration / 60)} min</span>
                      <button className="text-blue-600 dark:text-blue-400 hover:underline">
                        Start Practice →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Topics List (when no level selected) */}
          {!currentLevel && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {speakingTopics.map((topic, index) => (
                <div
                  key={topic.id || index}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-blue-300 dark:hover:border-blue-600"
                  onClick={() => setSelectedTopic(topic)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {topic.title}
                    </h3>
                    <span className="text-sm bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                      {Math.floor(topic.duration / 60)} min
                    </span>
                  </div>
                  
                  <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-2">
                    {topic.question}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span className="capitalize">{topic.level}</span>
                    <button className="text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 dark:hover:text-blue-300">
                      Start Practice →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleNextTopic}
          className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          <span>←</span>
          <span>Back to Topics</span>
        </button>
        
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {selectedTopic.title}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Preparation Time: {formatTime(selectedTopic.duration)}
          </p>
          {isRecording && (
            <p className="text-sm text-green-600 dark:text-green-400">
              Recording: {formatTime(recordingTime)}
            </p>
          )}
        </div>
        
        <div className="w-20"></div>
      </div>

      {/* Question and Prompt */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          🎯 Speaking Task
        </h3>
        <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
          {selectedTopic.question}
        </p>
        
        {selectedTopic.prompt && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700 mb-4">
            <p className="text-blue-800 dark:text-blue-300">
              <strong>💡 Prompt:</strong> {selectedTopic.prompt}
            </p>
          </div>
        )}
        
        {/* Useful Vocabulary */}
        {selectedTopic.vocabulary && selectedTopic.vocabulary.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              📚 Useful Vocabulary:
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedTopic.vocabulary.map((word, index) => (
                <span 
                  key={index}
                  className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        {selectedTopic.tips && selectedTopic.tips.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              💡 Speaking Tips:
            </h4>
            <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
              {selectedTopic.tips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Live Transcription */}
      {(isListening || transcript) && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
            <span className="mr-2">🎙️</span>
            Live Transcription:
            {isListening && (
              <span className="ml-2 text-sm text-green-600 dark:text-green-400 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                Listening...
              </span>
            )}
          </h4>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 min-h-20">
            <p className="text-gray-700 dark:text-gray-300 mb-2 whitespace-pre-wrap">
              {transcript}
            </p>
            {interimTranscript && (
              <p className="text-gray-500 dark:text-gray-400 italic">
                {interimTranscript}
              </p>
            )}
            {!transcript && !interimTranscript && (
              <p className="text-gray-400 dark:text-gray-500 italic">
                Start speaking to see transcription...
              </p>
            )}
          </div>
        </div>
      )}

      {/* Timer and Recording Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        {/* Timer */}
        <div className="text-center mb-6">
          <div className={`text-5xl font-bold mb-2 ${
            localTimeLeft < 30 ? 'text-red-500 animate-pulse' : 'text-gray-900 dark:text-white'
          }`}>
            {formatTime(localTimeLeft)}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isRecording ? 'Time remaining' : 'Preparation time'}
          </p>
          {isRecording && (
            <p className="text-lg text-green-600 dark:text-green-400 font-semibold mt-2">
              ● Recording... {formatTime(recordingTime)}
            </p>
          )}
        </div>

        {/* Recording Controls */}
        <div className="flex justify-center space-x-4">
          {!practiceCompleted && !isRecording && !recordedAudio && (
            <button
              onClick={handleStartRecording}
              disabled={!enrolled}
              className="px-8 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:bg-gray-400 transition-colors shadow-lg font-semibold text-lg flex items-center space-x-3"
            >
              <span className="text-2xl">🎤</span>
              <span>{enrolled ? 'Start Speaking' : 'Enroll to Practice'}</span>
            </button>
          )}
          
          {isRecording && (
            <button
              onClick={handleStopRecording}
              className="px-8 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors shadow-lg font-semibold text-lg flex items-center space-x-3 animate-pulse"
            >
              <span className="text-2xl">⏹️</span>
              <span>Stop Recording</span>
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {practiceCompleted && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
              🎉 Practice Completed!
            </h3>
            
            {/* Score Display */}
            <div className="text-center mb-6">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full text-white text-2xl font-bold shadow-lg mb-4 ${
                score >= 90 ? 'bg-gradient-to-r from-green-400 to-green-600' :
                score >= 80 ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                score >= 70 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                'bg-gradient-to-r from-red-400 to-red-600'
              }`}>
                {score}%
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                {score >= 90 && 'Excellent! Professional level speaking! 🏆'}
                {score >= 80 && score < 90 && 'Great job! Strong communication skills. 👍'}
                {score >= 70 && score < 80 && 'Good effort! Solid foundation with room to grow. 💪'}
                {score >= 60 && score < 70 && 'Nice try! Keep practicing to improve. 🌟'}
                {score < 60 && 'Good start! Regular practice will help you improve. 📈'}
              </p>
            </div>

            {/* Recorded Audio Player */}
            {recordedAudio && (
              <div className="mb-4">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-center">
                  🎧 Your Recording:
                </h4>
                <audio 
                  controls 
                  className="w-full rounded-lg"
                  src={recordedAudio}
                >
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </div>

          {/* Toggle Detailed Feedback */}
          <div className="text-center">
            <button
              onClick={handleShowDetailedFeedback}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center space-x-2 mx-auto"
            >
              <span>{showDetailedFeedback ? '📋' : '📊'}</span>
              <span>{showDetailedFeedback ? 'Hide Detailed Analysis' : 'Show Detailed Analysis'}</span>
            </button>
          </div>

          {/* Detailed Feedback */}
          {showDetailedFeedback && renderDetailedFeedback()}

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleTryAgain}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center space-x-2"
            >
              <span>🔄</span>
              <span>Try Again</span>
            </button>
            <button
              onClick={handleNextTopic}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center space-x-2"
            >
              <span>📚</span>
              <span>Next Topic</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseSpeakingPanel;


