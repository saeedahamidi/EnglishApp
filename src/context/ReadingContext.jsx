import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial state
const initialState = {
  currentLesson: null,
  progress: {},
  userAnswers: {},
  vocabulary: [],
  settings: {
    fontSize: 'medium',
    fontFamily: 'sans',
    lineHeight: 'relaxed',
    theme: 'light',
    audioEnabled: true,
    autoPlay: false
  },
  notes: {}
};

// Action types
const READING_ACTIONS = {
  SET_CURRENT_LESSON: 'SET_CURRENT_LESSON',
  UPDATE_PROGRESS: 'UPDATE_PROGRESS',
  SUBMIT_ANSWER: 'SUBMIT_ANSWER',
  ADD_VOCABULARY: 'ADD_VOCABULARY',
  REMOVE_VOCABULARY: 'REMOVE_VOCABULARY',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  SAVE_NOTE: 'SAVE_NOTE',
  MARK_COMPLETED: 'MARK_COMPLETED',
  LOAD_DATA: 'LOAD_DATA',
  RESET_LESSON: 'RESET_LESSON',
  RESET_ALL_DATA: 'RESET_ALL_DATA'
};

// Reducer function
const readingReducer = (state, action) => {
  switch (action.type) {
    case READING_ACTIONS.SET_CURRENT_LESSON:
      return {
        ...state,
        currentLesson: action.payload
      };

    case READING_ACTIONS.UPDATE_PROGRESS:
      const { lessonId, progressData } = action.payload;
      const currentProgress = state.progress[lessonId] || {};
      
      return {
        ...state,
        progress: {
          ...state.progress,
          [lessonId]: {
            startedAt: currentProgress.startedAt || new Date().toISOString(),
            completed: currentProgress.completed || false,
            timeSpent: currentProgress.timeSpent || 0,
            score: currentProgress.score || 0,
            lastActivity: new Date().toISOString(),
            ...progressData
          }
        }
      };

    case READING_ACTIONS.SUBMIT_ANSWER:
      const { lessonId: answerLessonId, questionId, answer } = action.payload;
      
      // Update user answers
      const currentAnswers = { ...state.userAnswers[answerLessonId] || {} };
      currentAnswers[questionId] = answer;

      // Calculate new score
      const lesson = state.currentLesson;
      const totalQuestions = lesson?.questions?.length || 0;
      const correctAnswers = Object.values(currentAnswers).filter(
        (ans, index) => {
          const question = lesson?.questions?.[index];
          return question && ans === question.correctAnswer;
        }
      ).length;

      const newScore = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

      return {
        ...state,
        userAnswers: {
          ...state.userAnswers,
          [answerLessonId]: currentAnswers
        },
        progress: {
          ...state.progress,
          [answerLessonId]: {
            ...state.progress[answerLessonId],
            score: newScore,
            lastActivity: new Date().toISOString()
          }
        }
      };

    case READING_ACTIONS.ADD_VOCABULARY:
      // Check for duplicates
      const isDuplicate = state.vocabulary.some(
        item => item.word === action.payload.word && item.lessonId === action.payload.lessonId
      );

      if (isDuplicate) {
        return state;
      }

      return {
        ...state,
        vocabulary: [action.payload, ...state.vocabulary]
      };

    case READING_ACTIONS.REMOVE_VOCABULARY:
      return {
        ...state,
        vocabulary: state.vocabulary.filter(item => item.id !== action.payload)
      };

    case READING_ACTIONS.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload
        }
      };

    case READING_ACTIONS.SAVE_NOTE:
      const { lessonId: noteLessonId, content } = action.payload;
      return {
        ...state,
        notes: {
          ...state.notes,
          [noteLessonId]: content
        }
      };

    case READING_ACTIONS.MARK_COMPLETED:
      const { lessonId: completedLessonId } = action.payload;
      return {
        ...state,
        progress: {
          ...state.progress,
          [completedLessonId]: {
            ...state.progress[completedLessonId],
            completed: true,
            completedAt: new Date().toISOString(),
            score: Math.max(state.progress[completedLessonId]?.score || 0, 100)
          }
        }
      };

    case READING_ACTIONS.LOAD_DATA:
      return {
        ...state,
        ...action.payload
      };

    case READING_ACTIONS.RESET_LESSON:
      const { lessonId: resetLessonId } = action.payload;
      const newUserAnswers = { ...state.userAnswers };
      const newProgress = { ...state.progress };
      const newNotes = { ...state.notes };
      const newVocabulary = state.vocabulary.filter(v => v.lessonId !== resetLessonId);

      delete newUserAnswers[resetLessonId];
      delete newProgress[resetLessonId];
      delete newNotes[resetLessonId];

      return {
        ...state,
        userAnswers: newUserAnswers,
        progress: newProgress,
        notes: newNotes,
        vocabulary: newVocabulary
      };

    case READING_ACTIONS.RESET_ALL_DATA:
      return {
        ...initialState,
        settings: state.settings // Keep settings
      };

    default:
      return state;
  }
};

// Create context
const ReadingContext = createContext();

// Provider component
export const ReadingProvider = ({ children }) => {
  const [state, dispatch] = useReducer(readingReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('english-reading-app-data');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        dispatch({
          type: READING_ACTIONS.LOAD_DATA,
          payload: parsedData
        });
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    const dataToSave = {
      progress: state.progress,
      userAnswers: state.userAnswers,
      vocabulary: state.vocabulary,
      settings: state.settings,
      notes: state.notes
    };
    
    try {
      localStorage.setItem('english-reading-app-data', JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }, [state.progress, state.userAnswers, state.vocabulary, state.settings, state.notes]);

  // Action creators
  const setCurrentLesson = (lesson) => {
    dispatch({
      type: READING_ACTIONS.SET_CURRENT_LESSON,
      payload: lesson
    });
  };

  const updateProgress = (lessonId, progressData) => {
    dispatch({
      type: READING_ACTIONS.UPDATE_PROGRESS,
      payload: {
        lessonId,
        progressData
      }
    });
  };

  const submitAnswer = (lessonId, questionId, answer) => {
    dispatch({
      type: READING_ACTIONS.SUBMIT_ANSWER,
      payload: { lessonId, questionId, answer }
    });
  };

  const addVocabulary = (vocabularyItem) => {
    dispatch({
      type: READING_ACTIONS.ADD_VOCABULARY,
      payload: vocabularyItem
    });
  };

  const removeVocabulary = (vocabularyId) => {
    dispatch({
      type: READING_ACTIONS.REMOVE_VOCABULARY,
      payload: vocabularyId
    });
  };

  const updateSettings = (newSettings) => {
    dispatch({
      type: READING_ACTIONS.UPDATE_SETTINGS,
      payload: newSettings
    });
  };

  const saveNote = (lessonId, content) => {
    dispatch({
      type: READING_ACTIONS.SAVE_NOTE,
      payload: { lessonId, content }
    });
  };

  const markAsCompleted = (lessonId) => {
    dispatch({
      type: READING_ACTIONS.MARK_COMPLETED,
      payload: { lessonId }
    });
  };

  const resetLesson = (lessonId) => {
    dispatch({
      type: READING_ACTIONS.RESET_LESSON,
      payload: { lessonId }
    });
  };

  const resetAllData = () => {
    dispatch({
      type: READING_ACTIONS.RESET_ALL_DATA
    });
  };

  // Getters
  const getLessonProgress = (lessonId) => {
    return state.progress[lessonId] || {
      startedAt: new Date().toISOString(),
      completed: false,
      timeSpent: 0,
      score: 0,
      lastActivity: new Date().toISOString()
    };
  };

  const getLessonNotes = (lessonId) => {
    return state.notes[lessonId] || '';
  };

  const getVocabularyByLesson = (lessonId) => {
    return state.vocabulary.filter(item => item.lessonId === lessonId);
  };

  const getOverallStats = () => {
    const lessons = Object.keys(state.progress);
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(lessonId => state.progress[lessonId].completed).length;
    const totalTime = lessons.reduce((total, lessonId) => total + (state.progress[lessonId].timeSpent || 0), 0);
    const averageScore = totalLessons > 0 
      ? lessons.reduce((total, lessonId) => total + (state.progress[lessonId].score || 0), 0) / totalLessons
      : 0;

    return {
      totalLessons,
      completedLessons,
      totalTime,
      averageScore: Math.round(averageScore),
      totalVocabulary: state.vocabulary.length
    };
  };

  const value = {
    // State
    ...state,
    
    // Actions
    setCurrentLesson,
    updateProgress,
    submitAnswer,
    addVocabulary,
    removeVocabulary,
    updateSettings,
    saveNote,
    markAsCompleted,
    resetLesson,
    resetAllData,
    
    // Getters
    getLessonProgress,
    getLessonNotes,
    getVocabularyByLesson,
    getOverallStats
  };

  return (
    <ReadingContext.Provider value={value}>
      {children}
    </ReadingContext.Provider>
  );
};

// Custom hook to use reading context
export const useReading = () => {
  const context = useContext(ReadingContext);
  if (!context) {
    throw new Error('useReading must be used within a ReadingProvider');
  }
  return context;
};

export default ReadingContext;