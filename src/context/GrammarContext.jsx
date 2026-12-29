import React, { createContext, useContext, useReducer, useEffect } from 'react';

// انواع action‌ها
const GRAMMAR_ACTIONS = {
  SET_LESSONS: 'SET_LESSONS',
  SET_CURRENT_LESSON: 'SET_CURRENT_LESSON',
  SET_USER_PROGRESS: 'SET_USER_PROGRESS',
  CREATE_LESSON: 'CREATE_LESSON',
  UPDATE_LESSON: 'UPDATE_LESSON',
  DELETE_LESSON: 'DELETE_LESSON',
  MARK_SECTION_COMPLETE: 'MARK_SECTION_COMPLETE',
  ADD_SECTION: 'ADD_SECTION',
  UPDATE_SECTION: 'UPDATE_SECTION',
  DELETE_SECTION: 'DELETE_SECTION',
  MOVE_SECTION: 'MOVE_SECTION'
};

// ساختار اولیه یک درس گرامر
const initialGrammarLesson = {
  id: '',
  title: '',
  slug: '',
  description: '',
  level: 'A1',
  courseId: '',
  order: 0,
  sections: [],
  estimatedDuration: 15,
  isActive: true,
  createdAt: '',
  updatedAt: ''
};

// حالت اولیه
const initialState = {
  lessons: [],
  currentLesson: null,
  userProgress: {},
  isLoading: false,
  error: null
};

// reducer
const grammarReducer = (state, action) => {
  switch (action.type) {
    case GRAMMAR_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };

    case GRAMMAR_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false };

    case GRAMMAR_ACTIONS.SET_LESSONS:
      return { ...state, lessons: action.payload, isLoading: false };

    case GRAMMAR_ACTIONS.SET_CURRENT_LESSON:
      return { ...state, currentLesson: action.payload };

    case GRAMMAR_ACTIONS.SET_USER_PROGRESS:
      return { ...state, userProgress: action.payload };

    case GRAMMAR_ACTIONS.CREATE_LESSON:
      const newLesson = {
        ...initialGrammarLesson,
        ...action.payload,
        id: `grammar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      return {
        ...state,
        lessons: [...state.lessons, newLesson],
        currentLesson: newLesson
      };

    case GRAMMAR_ACTIONS.UPDATE_LESSON:
      const updatedLessons = state.lessons.map(lesson =>
        lesson.id === action.payload.lessonId
          ? { ...lesson, ...action.payload.updates, updatedAt: new Date().toISOString() }
          : lesson
      );
      const updatedCurrentLesson = state.currentLesson?.id === action.payload.lessonId
        ? { ...state.currentLesson, ...action.payload.updates }
        : state.currentLesson;

      return {
        ...state,
        lessons: updatedLessons,
        currentLesson: updatedCurrentLesson
      };

    case GRAMMAR_ACTIONS.DELETE_LESSON:
      const filteredLessons = state.lessons.filter(lesson => lesson.id !== action.payload);
      return {
        ...state,
        lessons: filteredLessons,
        currentLesson: state.currentLesson?.id === action.payload ? null : state.currentLesson
      };

    case GRAMMAR_ACTIONS.MARK_SECTION_COMPLETE:
      const { lessonId, sectionId } = action.payload;
      const currentProgress = state.userProgress[lessonId] || { completedSections: [] };
      const completedSections = [...new Set([...currentProgress.completedSections, sectionId])];
      const lesson = state.lessons.find(l => l.id === lessonId);
      const progress = lesson ? (completedSections.length / lesson.sections.length) * 100 : 0;

      return {
        ...state,
        userProgress: {
          ...state.userProgress,
          [lessonId]: {
            ...currentProgress,
            completedSections,
            progress,
            lastUpdated: new Date().toISOString()
          }
        }
      };

    case GRAMMAR_ACTIONS.ADD_SECTION:
      const newSection = {
        id: `section_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: action.payload.sectionType,
        order: action.payload.sectionsLength,
        ...getDefaultSectionContent(action.payload.sectionType)
      };

      return {
        ...state,
        currentLesson: state.currentLesson ? {
          ...state.currentLesson,
          sections: [...state.currentLesson.sections, newSection]
        } : state.currentLesson
      };

    case GRAMMAR_ACTIONS.UPDATE_SECTION:
      if (!state.currentLesson) return state;

      return {
        ...state,
        currentLesson: {
          ...state.currentLesson,
          sections: state.currentLesson.sections.map(section =>
            section.id === action.payload.sectionId
              ? { ...section, ...action.payload.updates }
              : section
          )
        }
      };

    case GRAMMAR_ACTIONS.DELETE_SECTION:
      if (!state.currentLesson) return state;

      return {
        ...state,
        currentLesson: {
          ...state.currentLesson,
          sections: state.currentLesson.sections.filter(section => section.id !== action.payload)
        }
      };

    case GRAMMAR_ACTIONS.MOVE_SECTION:
      if (!state.currentLesson) return state;

      const movePayload = action.payload;
      const currentSectionIndex = state.currentLesson.sections.findIndex(s => s.id === movePayload.sectionId);
      const newSectionIndex = movePayload.direction === 'up' ? currentSectionIndex - 1 : currentSectionIndex + 1;

      if (newSectionIndex < 0 || newSectionIndex >= state.currentLesson.sections.length) {
        return state;
      }

      const movedSections = [...state.currentLesson.sections];
      [movedSections[currentSectionIndex], movedSections[newSectionIndex]] = [movedSections[newSectionIndex], movedSections[currentSectionIndex]];

      return {
        ...state,
        currentLesson: {
          ...state.currentLesson,
          sections: movedSections
        }
      };

    default:
      return state;
  }
};

// تابع کمکی برای محتوای پیش‌فرض سکشن
const getDefaultSectionContent = (sectionType) => {
  switch (sectionType) {
    case 'explanation':
      return {
        content: '## توضیحات جدید\nمتن توضیحات را اینجا وارد کنید...'
      };
    case 'formula':
      return {
        content: {
          positive: 'Subject + Verb + ...',
          negative: 'Subject + do/does + not + Verb + ...',
          question: 'Do/Does + Subject + Verb + ...?'
        }
      };
    case 'examples':
      return {
        content: {
          items: [
            { sentence: 'Example sentence here.', translation: 'ترجمه مثال اینجا قرار می‌گیرد.' }
          ]
        }
      };
    case 'exercise':
      return {
        content: {
          type: 'fill_blank',
          question: 'Complete the following sentence: She [] to school every day.',
          correctAnswer: 'goes',
          options: ['go', 'goes', 'going', 'went'],
          explanation: 'با فاعل سوم شخص مفرد (she) از goes استفاده می‌کنیم.'
        }
      };
    default:
      return { content: '' };
  }
};

// ایجاد Context
const GrammarContext = createContext();

// Provider Component
export const GrammarProvider = ({ children }) => {
  const [state, dispatch] = useReducer(grammarReducer, initialState);

  // بارگذاری داده‌ها از localStorage
  useEffect(() => {
    const loadData = () => {
      try {
        const savedLessons = localStorage.getItem('grammar-lessons');
        const savedProgress = localStorage.getItem('grammar-progress');

        if (savedLessons) {
          dispatch({ type: GRAMMAR_ACTIONS.SET_LESSONS, payload: JSON.parse(savedLessons) });
        }

        if (savedProgress) {
          dispatch({ type: GRAMMAR_ACTIONS.SET_USER_PROGRESS, payload: JSON.parse(savedProgress) });
        }
      } catch (error) {
        console.error('Error loading grammar data:', error);
        dispatch({ type: GRAMMAR_ACTIONS.SET_ERROR, payload: 'خطا در بارگذاری داده‌ها' });
      }
    };

    loadData();
  }, []);

  // ذخیره دروس در localStorage هنگام تغییر
  useEffect(() => {
    if (state.lessons.length > 0) {
      localStorage.setItem('grammar-lessons', JSON.stringify(state.lessons));
    }
  }, [state.lessons]);

  // ذخیره پیشرفت در localStorage هنگام تغییر
  useEffect(() => {
    if (Object.keys(state.userProgress).length > 0) {
      localStorage.setItem('grammar-progress', JSON.stringify(state.userProgress));
    }
  }, [state.userProgress]);

  // actions
  const actions = {
    setLoading: (isLoading) => 
      dispatch({ type: GRAMMAR_ACTIONS.SET_LOADING, payload: isLoading }),

    setError: (error) => 
      dispatch({ type: GRAMMAR_ACTIONS.SET_ERROR, payload: error }),

    setCurrentLesson: (lesson) => 
      dispatch({ type: GRAMMAR_ACTIONS.SET_CURRENT_LESSON, payload: lesson }),

    createLesson: (lessonData) => 
      dispatch({ type: GRAMMAR_ACTIONS.CREATE_LESSON, payload: lessonData }),

    updateLesson: (lessonId, updates) => 
      dispatch({ type: GRAMMAR_ACTIONS.UPDATE_LESSON, payload: { lessonId, updates } }),

    deleteLesson: (lessonId) => 
      dispatch({ type: GRAMMAR_ACTIONS.DELETE_LESSON, payload: lessonId }),

    markSectionComplete: (lessonId, sectionId) => 
      dispatch({ type: GRAMMAR_ACTIONS.MARK_SECTION_COMPLETE, payload: { lessonId, sectionId } }),

    addSection: (sectionType, sectionsLength) => 
      dispatch({ type: GRAMMAR_ACTIONS.ADD_SECTION, payload: { sectionType, sectionsLength } }),

    updateSection: (sectionId, updates) => 
      dispatch({ type: GRAMMAR_ACTIONS.UPDATE_SECTION, payload: { sectionId, updates } }),

    deleteSection: (sectionId) => 
      dispatch({ type: GRAMMAR_ACTIONS.DELETE_SECTION, payload: sectionId }),

    moveSection: (sectionId, direction) => 
      dispatch({ type: GRAMMAR_ACTIONS.MOVE_SECTION, payload: { sectionId, direction } })
  };

  const value = {
    ...state,
    ...actions
  };

  return (
    <GrammarContext.Provider value={value}>
      {children}
    </GrammarContext.Provider>
  );
};

// Hook برای استفاده از Context
export const useGrammar = () => {
  const context = useContext(GrammarContext);
  if (!context) {
    throw new Error('useGrammar must be used within a GrammarProvider');
  }
  return context;
};

export default GrammarContext;

