
import React, { createContext, useContext, useReducer } from 'react';

// Initial State
const initialState = {
  writingLessons: [],
  currentLesson: null,
  loading: false,
  error: null
};

// Action Types
const ACTIONS = {
  ADD_LESSON: 'ADD_LESSON',
  UPDATE_LESSON: 'UPDATE_LESSON',
  DELETE_LESSON: 'DELETE_LESSON',
  SET_CURRENT_LESSON: 'SET_CURRENT_LESSON',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR'
};

// Reducer
const writingReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.ADD_LESSON:
      return {
        ...state,
        writingLessons: [...state.writingLessons, { ...action.payload, id: Date.now(), createdAt: new Date().toISOString() }]
      };
    
    case ACTIONS.UPDATE_LESSON:
      return {
        ...state,
        writingLessons: state.writingLessons.map(lesson =>
          lesson.id === action.payload.id ? { ...lesson, ...action.payload.updatedData } : lesson
        )
      };
    
    case ACTIONS.DELETE_LESSON:
      return {
        ...state,
        writingLessons: state.writingLessons.filter(lesson => lesson.id !== action.payload)
      };
    
    case ACTIONS.SET_CURRENT_LESSON:
      return {
        ...state,
        currentLesson: action.payload
      };
    
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload
      };
    
    default:
      return state;
  }
};

// Create Context
const WritingContext = createContext();

// Provider Component
export const WritingProvider = ({ children }) => {
  const [state, dispatch] = useReducer(writingReducer, initialState);

  // Helper Functions
  const addWritingLesson = (lessonData) => {
    dispatch({ type: ACTIONS.ADD_LESSON, payload: lessonData });
  };

  const updateWritingLesson = (id, updatedData) => {
    dispatch({ type: ACTIONS.UPDATE_LESSON, payload: { id, updatedData } });
  };

  const deleteWritingLesson = (id) => {
    dispatch({ type: ACTIONS.DELETE_LESSON, payload: id });
  };

  const setCurrentLesson = (lesson) => {
    dispatch({ type: ACTIONS.SET_CURRENT_LESSON, payload: lesson });
  };

  const setLoading = (status) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: status });
  };

  const setError = (error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: error });
  };

  return (
    <WritingContext.Provider value={{
      ...state,
      addWritingLesson,
      updateWritingLesson,
      deleteWritingLesson,
      setCurrentLesson,
      setLoading,
      setError
    }}>
      {children}
    </WritingContext.Provider>
  );
};

// Custom Hook
export const useWriting = () => {
  const context = useContext(WritingContext);
  if (!context) {
    throw new Error('useWriting must be used within WritingProvider');
  }
  return context;
};


