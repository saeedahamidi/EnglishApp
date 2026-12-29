import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react';

const SpeakingContext = createContext();

const initialState = {
  currentLevel: null,
  selectedTopic: null,
  isRecording: false,
  recordedAudio: null,
  timeLeft: 0,
  score: 0,
  scoreBreakdown: {
    fluency: 0,
    pronunciation: 0,
    vocabulary: 0,
    grammar: 0,
    coherence: 0
  },
  practiceCompleted: false,
  practiceHistory: [],
  transcript: '',
  interimTranscript: '',
  isListening: false,
  audioBlob: null,
  actualSpeakingTime: 0,
  silenceDuration: 0,
  wordCount: 0,
  grammarErrors: [],
  pronunciationIssues: [],
  vocabularySuggestions: [],
  correctedText: '',
  detailedFeedback: ''
};

const ACTION_TYPES = {
  SET_LEVEL: 'SET_LEVEL',
  SET_TOPIC: 'SET_TOPIC',
  START_RECORDING: 'START_RECORDING',
  STOP_RECORDING: 'STOP_RECORDING',
  SET_RECORDED_AUDIO: 'SET_RECORDED_AUDIO',
  SET_TIME_LEFT: 'SET_TIME_LEFT',
  SET_SCORE: 'SET_SCORE',
  SET_SCORE_BREAKDOWN: 'SET_SCORE_BREAKDOWN',
  COMPLETE_PRACTICE: 'COMPLETE_PRACTICE',
  RESET_PRACTICE: 'RESET_PRACTICE',
  ADD_TO_HISTORY: 'ADD_TO_HISTORY',
  SET_TRANSCRIPT: 'SET_TRANSCRIPT',
  SET_INTERIM_TRANSCRIPT: 'SET_INTERIM_TRANSCRIPT',
  SET_LISTENING: 'SET_LISTENING',
  SET_AUDIO_BLOB: 'SET_AUDIO_BLOB',
  SET_ACTUAL_SPEAKING_TIME: 'SET_ACTUAL_SPEAKING_TIME',
  SET_SILENCE_DURATION: 'SET_SILENCE_DURATION',
  SET_WORD_COUNT: 'SET_WORD_COUNT',
  RESET_ANALYTICS: 'RESET_ANALYTICS',
  CLEAR_TOPIC: 'CLEAR_TOPIC',
  SET_GRAMMAR_ERRORS: 'SET_GRAMMAR_ERRORS',
  SET_PRONUNCIATION_ISSUES: 'SET_PRONUNCIATION_ISSUES',
  SET_VOCABULARY_SUGGESTIONS: 'SET_VOCABULARY_SUGGESTIONS',
  SET_CORRECTED_TEXT: 'SET_CORRECTED_TEXT',
  SET_DETAILED_FEEDBACK: 'SET_DETAILED_FEEDBACK'
};

const speakingReducer = (state, action) => {
  switch (action.type) {
    case ACTION_TYPES.SET_LEVEL:
      return { ...state, currentLevel: action.payload, selectedTopic: null, practiceCompleted: false, score: 0, scoreBreakdown: initialState.scoreBreakdown, transcript: '' };
    case ACTION_TYPES.SET_TOPIC:
      if (!action.payload) return { ...state, selectedTopic: null };
      return { ...state, selectedTopic: action.payload, practiceCompleted: false, score: 0, scoreBreakdown: initialState.scoreBreakdown, transcript: '', actualSpeakingTime: 0, wordCount: 0 };
    case ACTION_TYPES.CLEAR_TOPIC:
      return { ...state, selectedTopic: null, currentLevel: null, practiceCompleted: false, score: 0, scoreBreakdown: initialState.scoreBreakdown, transcript: '', actualSpeakingTime: 0, wordCount: 0, grammarErrors: [], pronunciationIssues: [], vocabularySuggestions: [], correctedText: '' };
    case ACTION_TYPES.START_RECORDING:
      return { ...state, isRecording: true, practiceCompleted: false };
    case ACTION_TYPES.STOP_RECORDING:
      return { ...state, isRecording: false, isListening: false };
    case ACTION_TYPES.SET_RECORDED_AUDIO:
      return { ...state, recordedAudio: action.payload };
    case ACTION_TYPES.SET_TIME_LEFT:
      return { ...state, timeLeft: action.payload };
    case ACTION_TYPES.SET_SCORE:
      return { ...state, score: action.payload };
    case ACTION_TYPES.SET_SCORE_BREAKDOWN:
      return { ...state, scoreBreakdown: action.payload };
    case ACTION_TYPES.COMPLETE_PRACTICE:
      return { ...state, practiceCompleted: true };
    case ACTION_TYPES.RESET_PRACTICE:
      return { ...initialState, currentLevel: state.currentLevel, selectedTopic: state.selectedTopic, practiceHistory: state.practiceHistory };
    case ACTION_TYPES.ADD_TO_HISTORY:
      return { ...state, practiceHistory: [...state.practiceHistory, action.payload] };
    case ACTION_TYPES.SET_TRANSCRIPT:
      return { ...state, transcript: action.payload };
    case ACTION_TYPES.SET_INTERIM_TRANSCRIPT:
      return { ...state, interimTranscript: action.payload };
    case ACTION_TYPES.SET_LISTENING:
      return { ...state, isListening: action.payload };
    case ACTION_TYPES.SET_AUDIO_BLOB:
      return { ...state, audioBlob: action.payload };
    case ACTION_TYPES.SET_ACTUAL_SPEAKING_TIME:
      return { ...state, actualSpeakingTime: action.payload };
    case ACTION_TYPES.SET_SILENCE_DURATION:
      return { ...state, silenceDuration: action.payload };
    case ACTION_TYPES.SET_WORD_COUNT:
      return { ...state, wordCount: action.payload };
    case ACTION_TYPES.RESET_ANALYTICS:
      return { ...state, actualSpeakingTime: 0, silenceDuration: 0, wordCount: 0, transcript: '', grammarErrors: [], pronunciationIssues: [], vocabularySuggestions: [], correctedText: '' };
    case ACTION_TYPES.SET_GRAMMAR_ERRORS:
      return { ...state, grammarErrors: action.payload };
    case ACTION_TYPES.SET_PRONUNCIATION_ISSUES:
      return { ...state, pronunciationIssues: action.payload };
    case ACTION_TYPES.SET_VOCABULARY_SUGGESTIONS:
      return { ...state, vocabularySuggestions: action.payload };
    case ACTION_TYPES.SET_CORRECTED_TEXT:
      return { ...state, correctedText: action.payload };
    case ACTION_TYPES.SET_DETAILED_FEEDBACK:
      return { ...state, detailedFeedback: action.payload };
    default:
      return state;
  }
};

export const SpeakingProvider = ({ children }) => {
  const [state, dispatch] = useReducer(speakingReducer, initialState);
  const recognitionRef = useRef(null);
  const speakingTimerRef = useRef(null);

  // Function to analyze text and provide real feedback
  const analyzeAndScore = useCallback((text, speakingTime, wordCount) => {
    console.log('📝 Analyzing text:', text);
    
    if (!text || text.trim().length === 0) {
      return {
        score: 50,
        breakdown: { fluency: 50, pronunciation: 50, vocabulary: 50, grammar: 50, coherence: 50 },
        grammarErrors: [],
        pronunciationIssues: [],
        vocabularySuggestions: ['Please speak to get feedback'],
        correctedText: text,
        detailedFeedback: 'No speech detected. Please try again.'
      };
    }
    
    const lowerText = text.toLowerCase();
    
    // 1. Detect GRAMMAR ERRORS
    const grammarErrors = [];
    
    // Subject-verb agreement
    if (/\bi\s+is\b/i.test(text)) grammarErrors.push({ original: 'I is', correction: 'I am', message: 'Use "I am" instead of "I is"' });
    if (/\b(he|she|it)\s+are\b/i.test(text)) grammarErrors.push({ original: /(he|she|it)\s+are/i.exec(text)?.[0], correction: '$1 is', message: 'Use "he/she/it is"' });
    if (/\b(they|we|you)\s+is\b/i.test(text)) grammarErrors.push({ original: /(they|we|you)\s+is/i.exec(text)?.[0], correction: '$1 are', message: 'Use "they/we/you are"' });
    
    // Verb form errors
    if (/\b(have|has)\s+went\b/i.test(text)) grammarErrors.push({ original: 'have/has went', correction: 'have/has gone', message: 'Use past participle "gone"' });
    if (/\b(he|she|it)\s+go\s+to\b/i.test(text)) grammarErrors.push({ original: 'go to', correction: 'goes to', message: 'Add "es" for third person singular' });
    if (/\bam\s+want\b/i.test(text)) grammarErrors.push({ original: 'am want', correction: 'want', message: 'Remove "am" before "want"' });
    if (/\bdon't\s+knows\b/i.test(text)) grammarErrors.push({ original: "don't knows", correction: "don't know", message: 'Use base form after "don\'t"' });
    
    // Article errors
    if (/\ba\s+([aeiou]\w+)/i.test(text)) {
      const match = text.match(/\ba\s+([aeiou]\w+)/i);
      if (match) grammarErrors.push({ original: `a ${match[1]}`, correction: `an ${match[1]}`, message: 'Use "an" before vowel sounds' });
    }
    
    // Word order / extra words
    if (/\bmy\s+name\s+is\s+called\b/i.test(text)) grammarErrors.push({ original: 'my name is called', correction: 'my name is', message: 'Remove "called"' });
    if (/\bafter\s+that\s+the\s+my\b/i.test(text)) grammarErrors.push({ original: 'the my', correction: 'my', message: 'Remove extra "the"' });
    if (/\band\s+also\b/i.test(text)) grammarErrors.push({ original: 'and also', correction: 'and', message: 'Use either "and" or "also"' });
    
    // 2. Detect PRONUNCIATION ISSUES
    const pronunciationIssues = [];
    const hardWords = [
      { word: 'think', tip: 'Practice "th" sound (tongue between teeth)' },
      { word: 'this', tip: 'Practice voiced "th" sound' },
      { word: 'that', tip: 'Practice "th" sound' },
      { word: 'these', tip: 'Practice "th" sound' },
      { word: 'those', tip: 'Practice "th" sound' },
      { word: 'through', tip: '"th" + "r" combination' },
      { word: 'world', tip: 'Practice "r" and "l" together' },
      { word: 'word', tip: 'Practice "r" and "d"' },
      { word: 'very', tip: 'Practice "v" sound (bite lip)' },
      { word: 'well', tip: 'Practice "w" sound (rounded lips)' },
      { word: 'would', tip: 'Practice "w" sound' },
      { word: 'could', tip: 'Practice "c" + "oo"' },
      { word: 'should', tip: 'Practice "sh" sound' }
    ];
    
    hardWords.forEach(({ word, tip }) => {
      if (lowerText.includes(word)) {
        pronunciationIssues.push({ word, tip });
      }
    });
    
    // 3. Generate VOCABULARY SUGGESTIONS
    const vocabularySuggestions = [];
    const vocabMap = {
      'good': 'excellent, wonderful, outstanding',
      'bad': 'terrible, unfortunate, poor',
      'nice': 'pleasant, delightful, enjoyable',
      'big': 'large, enormous, significant',
      'small': 'tiny, minor, slight',
      'happy': 'pleased, delighted, content',
      'sad': 'unhappy, disappointed',
      'like': 'appreciate, enjoy, admire',
      'want': 'desire, wish, require',
      'get': 'obtain, receive, acquire',
      'very': 'extremely, highly, particularly',
      'really': 'truly, genuinely, absolutely',
      'thing': 'item, aspect, element',
      'lot': 'many, numerous, several'
    };
    
    Object.entries(vocabMap).forEach(([basic, advanced]) => {
      if (lowerText.includes(basic)) {
        vocabularySuggestions.push(`Replace "${basic}" with ${advanced}`);
      }
    });
    
    // Check word count
    if (wordCount < 30) {
      vocabularySuggestions.push('Add more details and examples to your response');
    }
    
    // 4. Generate CORRECTED TEXT
    let correctedText = text;
    grammarErrors.forEach(error => {
      if (typeof error.correction === 'string') {
        correctedText = correctedText.replace(new RegExp(error.original, 'gi'), error.correction);
      }
    });
    
    // Basic capitalization and punctuation
    correctedText = correctedText.charAt(0).toUpperCase() + correctedText.slice(1);
    if (!correctedText.match(/[.!?]$/)) correctedText += '.';
    
    // 5. Calculate SCORES based on REAL performance
    // Grammar score
    let grammarScore = 100 - (grammarErrors.length * 15);
    grammarScore = Math.max(50, Math.min(100, grammarScore));
    
    // Pronunciation score
    let pronunciationScore = 100 - (pronunciationIssues.length * 8);
    pronunciationScore = Math.max(50, Math.min(100, pronunciationScore));
    
    // Vocabulary score
    let vocabularyScore = 75;
    if (vocabularySuggestions.length === 0) vocabularyScore = 90;
    else if (vocabularySuggestions.length <= 2) vocabularyScore = 75;
    else vocabularyScore = 60;
    
    // Fluency score (based on word count and speaking time)
    let fluencyScore = 70;
    const speakingRate = speakingTime > 0 ? (wordCount / speakingTime) * 60 : 0;
    if (speakingRate >= 100 && speakingRate <= 160) fluencyScore = 85;
    else if (speakingRate < 80) fluencyScore = 55;
    else if (speakingRate > 180) fluencyScore = 60;
    else if (wordCount > 50) fluencyScore = 80;
    else if (wordCount > 30) fluencyScore = 70;
    else fluencyScore = 55;
    
    // Coherence score (sentence structure)
    let coherenceScore = 65;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (sentences.length >= 2) coherenceScore += 15;
    if (sentences.length >= 3) coherenceScore += 10;
    if (/(first|second|finally|however|therefore|moreover|for example|and|but|so)/i.test(text)) coherenceScore += 10;
    coherenceScore = Math.min(100, coherenceScore);
    
    const breakdown = {
      fluency: Math.round(fluencyScore),
      pronunciation: Math.round(pronunciationScore),
      vocabulary: Math.round(vocabularyScore),
      grammar: Math.round(grammarScore),
      coherence: Math.round(coherenceScore)
    };
    
    const overallScore = Math.round(
      (breakdown.fluency * 0.25) +
      (breakdown.pronunciation * 0.2) +
      (breakdown.vocabulary * 0.2) +
      (breakdown.grammar * 0.2) +
      (breakdown.coherence * 0.15)
    );
    
    // Detailed feedback message
    let detailedFeedback = '';
    if (overallScore >= 85) detailedFeedback = '🎉 Excellent! Your speaking is very clear and well-structured!';
    else if (overallScore >= 75) detailedFeedback = '👍 Good job! Keep practicing to improve further.';
    else if (overallScore >= 65) detailedFeedback = '📈 Nice effort! Focus on grammar and vocabulary tips above.';
    else detailedFeedback = '🌱 Good start! Review the corrections and try again.';
    
    console.log('✅ Analysis result:', { overallScore, grammarErrors: grammarErrors.length, pronunciationIssues: pronunciationIssues.length });
    
    return {
      score: overallScore,
      breakdown,
      grammarErrors,
      pronunciationIssues,
      vocabularySuggestions: vocabularySuggestions.slice(0, 4),
      correctedText,
      detailedFeedback
    };
  }, []);

  // Speech Recognition Setup
  const initializeSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech recognition not supported');
      return;
    }
    
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';
    
    recognitionRef.current.onstart = () => {
      dispatch({ type: ACTION_TYPES.SET_LISTENING, payload: true });
    };
    
    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      let interim = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      
      if (finalTranscript) {
        const newTranscript = state.transcript + finalTranscript;
        dispatch({ type: ACTION_TYPES.SET_TRANSCRIPT, payload: newTranscript });
        
        const words = newTranscript.trim().split(/\s+/).filter(w => w.length > 0);
        dispatch({ type: ACTION_TYPES.SET_WORD_COUNT, payload: words.length });
      }
      
      dispatch({ type: ACTION_TYPES.SET_INTERIM_TRANSCRIPT, payload: interim });
    };
    
    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
    };
    
    recognitionRef.current.onend = () => {
      dispatch({ type: ACTION_TYPES.SET_LISTENING, payload: false });
    };
  }, [state.transcript]);

  const startSpeechRecognition = useCallback(() => {
    if (!recognitionRef.current) {
      initializeSpeechRecognition();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        dispatch({ type: ACTION_TYPES.SET_LISTENING, payload: true });
        
        speakingTimerRef.current = setInterval(() => {
          dispatch({ type: ACTION_TYPES.SET_ACTUAL_SPEAKING_TIME, payload: state.actualSpeakingTime + 1 });
        }, 1000);
      } catch (error) {
        console.error('Error starting:', error);
      }
    }
  }, [initializeSpeechRecognition, state.actualSpeakingTime]);

  const stopSpeechRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping:', error);
      }
    }
    if (speakingTimerRef.current) {
      clearInterval(speakingTimerRef.current);
    }
    dispatch({ type: ACTION_TYPES.SET_LISTENING, payload: false });
  }, []);

  const startRecording = useCallback(() => {
    dispatch({ type: ACTION_TYPES.START_RECORDING });
    dispatch({ type: ACTION_TYPES.RESET_ANALYTICS });
    startSpeechRecognition();
  }, [startSpeechRecognition]);

  const stopRecording = useCallback(() => {
    stopSpeechRecognition();
    dispatch({ type: ACTION_TYPES.STOP_RECORDING });
    
    // Perform analysis
    setTimeout(() => {
      const result = analyzeAndScore(state.transcript, state.actualSpeakingTime, state.wordCount);
      
      dispatch({ type: ACTION_TYPES.SET_SCORE, payload: result.score });
      dispatch({ type: ACTION_TYPES.SET_SCORE_BREAKDOWN, payload: result.breakdown });
      dispatch({ type: ACTION_TYPES.SET_GRAMMAR_ERRORS, payload: result.grammarErrors });
      dispatch({ type: ACTION_TYPES.SET_PRONUNCIATION_ISSUES, payload: result.pronunciationIssues });
      dispatch({ type: ACTION_TYPES.SET_VOCABULARY_SUGGESTIONS, payload: result.vocabularySuggestions });
      dispatch({ type: ACTION_TYPES.SET_CORRECTED_TEXT, payload: result.correctedText });
      dispatch({ type: ACTION_TYPES.SET_DETAILED_FEEDBACK, payload: result.detailedFeedback });
      dispatch({ type: ACTION_TYPES.COMPLETE_PRACTICE });
      
      // Add to history
      dispatch({
        type: ACTION_TYPES.ADD_TO_HISTORY,
        payload: {
          topic: state.selectedTopic?.title,
          date: new Date().toISOString(),
          score: result.score,
          transcript: state.transcript
        }
      });
    }, 100);
  }, [stopSpeechRecognition, analyzeAndScore, state.transcript, state.actualSpeakingTime, state.wordCount, state.selectedTopic]);

  const resetPractice = useCallback(() => {
    stopSpeechRecognition();
    dispatch({ type: ACTION_TYPES.RESET_PRACTICE });
  }, [stopSpeechRecognition]);

  const getAnalytics = useCallback(() => ({
    actualSpeakingTime: state.actualSpeakingTime,
    wordCount: state.wordCount,
    transcript: state.transcript,
    grammarErrors: state.grammarErrors,
    pronunciationIssues: state.pronunciationIssues,
    vocabularySuggestions: state.vocabularySuggestions,
    correctedText: state.correctedText,
    detailedFeedback: state.detailedFeedback
  }), [state]);

  const calculateAdvancedScore = useCallback(() => {
    return { overallScore: state.score, breakdown: state.scoreBreakdown };
  }, [state.score, state.scoreBreakdown]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (speakingTimerRef.current) clearInterval(speakingTimerRef.current);
    };
  }, []);

  return (
    <SpeakingContext.Provider value={{
      ...state,
      setCurrentLevel: (level) => dispatch({ type: ACTION_TYPES.SET_LEVEL, payload: level }),
      setSelectedTopic: (topic) => dispatch({ type: ACTION_TYPES.SET_TOPIC, payload: topic }),
      clearTopic: () => dispatch({ type: ACTION_TYPES.CLEAR_TOPIC }),
      startRecording,
      stopRecording,
      setRecordedAudio: (audio) => dispatch({ type: ACTION_TYPES.SET_RECORDED_AUDIO, payload: audio }),
      setTimeLeft: (time) => dispatch({ type: ACTION_TYPES.SET_TIME_LEFT, payload: time }),
      setScore: (score) => dispatch({ type: ACTION_TYPES.SET_SCORE, payload: score }),
      setScoreBreakdown: (breakdown) => dispatch({ type: ACTION_TYPES.SET_SCORE_BREAKDOWN, payload: breakdown }),
      completePractice: () => dispatch({ type: ACTION_TYPES.COMPLETE_PRACTICE }),
      resetPractice,
      addToHistory: (practice) => dispatch({ type: ACTION_TYPES.ADD_TO_HISTORY, payload: practice }),
      setTranscript: (text) => dispatch({ type: ACTION_TYPES.SET_TRANSCRIPT, payload: text }),
      setInterimTranscript: (text) => dispatch({ type: ACTION_TYPES.SET_INTERIM_TRANSCRIPT, payload: text }),
      setListening: (isListening) => dispatch({ type: ACTION_TYPES.SET_LISTENING, payload: isListening }),
      setAudioBlob: (blob) => dispatch({ type: ACTION_TYPES.SET_AUDIO_BLOB, payload: blob }),
      calculateAdvancedScore,
      getAnalytics
    }}>
      {children}
    </SpeakingContext.Provider>
  );
};

export const useSpeaking = () => {
  const context = useContext(SpeakingContext);
  if (!context) throw new Error('useSpeaking must be used within a SpeakingProvider');
  return context;
};

export default SpeakingContext;


