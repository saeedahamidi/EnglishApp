// src/context/ListeningContext.jsx
import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import axios from 'axios';

const ListeningContext = createContext();

const BASE_URL = 'https://englishapp-bf4s.onrender.com';

export const useListening = () => {
  const context = useContext(ListeningContext);
  if (!context) {
    throw new Error('useListening must be used within ListeningProvider');
  }
  return context;
};

export const ListeningProvider = ({ children }) => {
  const [currentLesson, setCurrentLesson] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showTranscript, setShowTranscript] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  
  const audioRef = useRef(null);
  const token = localStorage.getItem('token');

  const getAuthHeaders = () => ({
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'multipart/form-data'
    }
  });

  // Check if lesson ID is valid (not a temporary ID from sections)
  const isValidLessonId = (lessonId) => {
    if (!lessonId) return false;
    const idStr = lessonId.toString();
    // Valid MongoDB ObjectId is 24 characters hex
    return idStr.length === 24 && /^[0-9a-fA-F]+$/.test(idStr);
  };

  // Get full audio URL
  const getAudioUrl = (audioPath) => {
    if (!audioPath) return null;
    if (audioPath.startsWith('http')) return audioPath;
    if (audioPath.startsWith('/uploads')) return `${BASE_URL}${audioPath}`;
    return `${BASE_URL}/uploads/${audioPath}`;
  };

  // Load all listening lessons for a course from API
  const loadLessons = useCallback(async (courseId) => {
    if (!courseId) {
      console.error('❌ loadLessons: courseId is required');
      return { success: false, error: 'courseId is required' };
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const url = `${BASE_URL}/api/listening/course/${courseId}`;
      console.log('📚 Loading lessons from:', url);
      
      const response = await axios.get(url);
      const lessonsData = response.data.lessons || [];
      setLessons(lessonsData);
      
      console.log(`✅ Loaded ${lessonsData.length} listening lessons from API`);
      return { success: true, lessons: lessonsData };
    } catch (err) {
      console.error('❌ Failed to load listening lessons:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load lessons';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load a single lesson from API (only for valid IDs)
  const loadLesson = useCallback(async (lessonId) => {
    if (!lessonId || !isValidLessonId(lessonId)) {
      console.warn('⚠️ Skipping API call for invalid lesson ID:', lessonId);
      return { success: false, error: 'Invalid lesson ID - lesson not found in database' };
    }

    setIsLoading(true);
    setError(null);
    setQuizCompleted(false);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setQuizScore(0);
    
    try {
      const url = `${BASE_URL}/api/listening/${lessonId}`;
      console.log('🎧 Loading lesson from API:', url);
      
      const response = await axios.get(url);
      const lesson = response.data.lesson;
      
      // Ensure audio URL is correct
      if (lesson.audioUrl) {
        lesson.fullAudioUrl = getAudioUrl(lesson.audioUrl);
      }
      
      setCurrentLesson(lesson);
      setDuration(lesson.duration || 0);
      
      if (audioRef.current && lesson.audioUrl) {
        const audioSrc = getAudioUrl(lesson.audioUrl);
        audioRef.current.src = audioSrc;
        audioRef.current.load();
      }
      
      return { success: true, lesson };
    } catch (err) {
      console.error('❌ Failed to load listening lesson:', err);
      setError(err.response?.data?.message || 'Failed to load lesson');
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Set lesson directly (for lessons from course sections)
  const setDirectLesson = useCallback((lesson) => {
    if (!lesson) {
      console.error('❌ setDirectLesson: lesson is required');
      return false;
    }
    
    console.log('🎧 Setting lesson directly from sections:', lesson.title);
    console.log('🎧 Original audioUrl:', lesson.audioUrl);
    
    // Create a copy of the lesson with full audio URL
    const lessonWithFullUrl = {
      ...lesson,
      fullAudioUrl: getAudioUrl(lesson.audioUrl)
    };
    
    console.log('🎧 Full audio URL:', lessonWithFullUrl.fullAudioUrl);
    
    setCurrentLesson(lessonWithFullUrl);
    setDuration(lesson.duration || 0);
    setQuizCompleted(false);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setQuizScore(0);
    setError(null);
    
    // Set up audio element
    if (audioRef.current) {
      const audioSrc = getAudioUrl(lesson.audioUrl);
      if (audioSrc) {
        audioRef.current.src = audioSrc;
        audioRef.current.load();
        console.log('🎧 Audio element loaded with src:', audioSrc);
      } else {
        console.error('❌ No valid audio URL found for lesson:', lesson.title);
        setError('Audio file not found for this lesson.');
      }
    }
    
    return true;
  }, []);

  // Create a new listening lesson
  const createListeningLesson = useCallback(async (lessonData) => {
    console.log('📤 createListeningLesson called with:', {
      title: lessonData.title,
      courseId: lessonData.courseId,
      hasAudioFile: !!lessonData.audioFile
    });

    if (!lessonData.title) {
      return { success: false, error: 'Title is required' };
    }
    
    if (!lessonData.courseId) {
      return { success: false, error: 'Course ID is required' };
    }

    if (!lessonData.audioFile) {
      return { success: false, error: 'Audio file is required' };
    }

    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('title', lessonData.title);
    formData.append('description', lessonData.description || '');
    formData.append('level', lessonData.level || 'intermediate');
    formData.append('duration', lessonData.duration || 0);
    formData.append('transcript', lessonData.transcript || '');
    formData.append('courseId', lessonData.courseId);
    formData.append('sectionId', lessonData.sectionId || '');
    formData.append('questions', JSON.stringify(lessonData.questions || []));
    formData.append('vocabulary', JSON.stringify(lessonData.vocabulary || []));
    formData.append('audioFile', lessonData.audioFile);
    
    try {
      const url = `${BASE_URL}/api/listening`;
      console.log('📤 POST request to:', url);
      
      const response = await axios.post(url, formData, getAuthHeaders());
      
      if (response.data.success) {
        if (lessonData.courseId) {
          await loadLessons(lessonData.courseId);
        }
        return { success: true, lesson: response.data.lesson };
      } else {
        return { success: false, error: response.data.message || 'Unknown error' };
      }
    } catch (err) {
      console.error('❌ Failed to create listening lesson:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create lesson';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [loadLessons, getAuthHeaders]);

  // Audio controls
  const togglePlayPause = useCallback(async () => {
    if (!audioRef.current) {
      console.error('❌ Audio element not available');
      return;
    }
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        // Check if audio has source
        if (!audioRef.current.src) {
          console.error('❌ No audio source loaded');
          setError('Audio source not loaded. Please try again.');
          return;
        }
        
        await audioRef.current.play();
        setIsPlaying(true);
        setError(null);
      } catch (err) {
        console.error('❌ Audio playback failed:', err);
        setError(`Playback failed: ${err.message}`);
      }
    }
  }, [isPlaying]);

  const seekTo = useCallback((time) => {
    if (audioRef.current && !isNaN(time)) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const changePlaybackSpeed = useCallback((speed) => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      setPlaybackSpeed(speed);
    }
  }, []);

  const resetLesson = useCallback(() => {
    setQuizCompleted(false);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setQuizScore(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }
  }, []);

  const submitQuiz = useCallback(() => {
    if (!currentLesson?.questions?.length) return 0;
    
    let correctCount = 0;
    currentLesson.questions.forEach(question => {
      if (userAnswers[question.id] === question.correctAnswer) {
        correctCount++;
      }
    });
    
    const score = (correctCount / currentLesson.questions.length) * 100;
    setQuizScore(score);
    setQuizCompleted(true);
    return score;
  }, [currentLesson, userAnswers]);

  // Audio event listeners
  React.useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      console.log('🎵 Audio metadata loaded, duration:', audio.duration);
    };
    const handleEnded = () => setIsPlaying(false);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = (e) => {
      console.error('🎵 Audio error:', e);
      setError('Failed to load audio file. Please check if the file exists.');
    };
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);
    
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const value = {
    currentLesson,
    lessons,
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
    loadLessons,
    loadLesson,
    setDirectLesson,
    createListeningLesson,
    togglePlayPause,
    seekTo,
    changePlaybackSpeed,
    resetLesson,
    submitQuiz,
    setCurrentQuestionIndex,
    setUserAnswers,
    setShowTranscript,
  };

  return (
    <ListeningContext.Provider value={value}>
      {children}
      <audio ref={audioRef} style={{ display: 'none' }} />
    </ListeningContext.Provider>
  );
};
