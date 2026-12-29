//src/components/CourseGrammarPanel.jsx
import React, { useState, useEffect } from 'react';

// کامپوننت تست پویا بر اساس دروس مطالعه شده
const TestPage = ({ 
  currentTest, 
  testAnswers, 
  onAnswerSelect, 
  onCompleteTest, 
  onExitTest, 
  userProgress, 
  grammarLessons,
  testQuestions: initialTestQuestions 
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [testQuestions, setTestQuestions] = useState([]);

  // تولید سوالات بر اساس دروس مطالعه شده
  useEffect(() => {
    if (currentTest && grammarLessons) {
      if (initialTestQuestions && initialTestQuestions.length > 0) {
        setTestQuestions(initialTestQuestions);
      } else {
        const questions = generateTestQuestions(currentTest.type, userProgress, grammarLessons);
        setTestQuestions(questions);
      }
    }
  }, [currentTest, userProgress, grammarLessons, initialTestQuestions]);

  // تابع تولید سوالات پویا
  const generateTestQuestions = (testLevel, progress, lessons) => {
    const completedLessons = lessons.filter(lesson => {
      const lessonId = lesson.id || lesson._id;
      return progress[lessonId] && progress[lessonId].progress >= 70; // دروس با پیشرفت بالای ۷۰٪
    });

    console.log('📊 Completed lessons for test:', completedLessons.length);

    if (completedLessons.length === 0) {
      // اگر هیچ درسی کامل نشده، از سوالات عمومی استفاده کن
      return getGeneralQuestions(testLevel);
    }

    let questions = [];
    
    // برای هر درس کامل شده، سوالات مرتبط ایجاد کن
    completedLessons.forEach(lesson => {
      const lessonQuestions = generateQuestionsFromLesson(lesson, testLevel);
      questions = [...questions, ...lessonQuestions];
    });

    // اگر سوالات کافی نیست، سوالات عمومی اضافه کن
    if (questions.length < 5) {
      const generalQuestions = getGeneralQuestions(testLevel);
      questions = [...questions, ...generalQuestions.slice(0, 5 - questions.length)];
    }

    // سوالات را مخلوط کن
    return questions.sort(() => Math.random() - 0.5).slice(0, 10); // حداکثر ۱۰ سوال
  };

  // تولید سوالات از یک درس خاص
  const generateQuestionsFromLesson = (lesson, testLevel) => {
    const questions = [];
    const lessonId = lesson.id || lesson._id;

    // بر اساس نوع درس سوالات مختلف ایجاد کن
    if (lesson.sections) {
      lesson.sections.forEach(section => {
        if (section.type === 'formula' && section.content) {
          // سوالات مربوط به فرمول‌های گرامری
          const formulaQuestion = generateFormulaQuestion(section, lesson.title);
          if (formulaQuestion) questions.push(formulaQuestion);
        }
        else if (section.type === 'examples' && section.content && section.content.items) {
          // سوالات مربوط به مثال‌ها
          const exampleQuestions = generateExampleQuestions(section, lesson.title);
          questions.push(...exampleQuestions);
        }
        else if (section.type === 'exercise' && section.content) {
          // سوالات از تمرین‌های موجود
          const exerciseQuestion = generateExerciseQuestion(section, lesson.title);
          if (exerciseQuestion) questions.push(exerciseQuestion);
        }
      });
    }

    return questions;
  };

  // تولید سوال از فرمول‌های گرامری
  const generateFormulaQuestion = (section, lessonTitle) => {
    if (!section.content.positive) return null;

    const formula = section.content.positive;
    const tenseMatch = formula.match(/(am|is|are|was|were|have|has|had|will|do|does|did)/i);
    
    if (tenseMatch) {
      const tense = tenseMatch[1].toLowerCase();
      const questions = {
        'am': 'Present Continuous',
        'is': 'Present Continuous', 
        'are': 'Present Continuous',
        'was': 'Past Continuous',
        'were': 'Past Continuous',
        'have': 'Present Perfect',
        'has': 'Present Perfect',
        'had': 'Past Perfect',
        'will': 'Future Simple',
        'do': 'Present Simple',
        'does': 'Present Simple',
        'did': 'Past Simple'
      };

      return {
        id: `formula-${Date.now()}-${Math.random()}`,
        question: `Which tense is used in this structure: "${formula}"?`,
        options: Object.values(questions).filter((v, i, a) => a.indexOf(v) === i),
        correctAnswer: questions[tense],
        lesson: lessonTitle,
        type: 'tense_identification'
      };
    }

    return null;
  };

  // تولید سوال از مثال‌ها
  const generateExampleQuestions = (section, lessonTitle) => {
    const questions = [];
    
    section.content.items.forEach((example, index) => {
      // سوال جای خالی
      if (example.sentence && example.translation) {
        const words = example.sentence.split(' ');
        if (words.length > 4) {
          const blankIndex = Math.floor(Math.random() * (words.length - 2)) + 1;
          const correctWord = words[blankIndex];
          const sentenceWithBlank = [...words];
          sentenceWithBlank[blankIndex] = '______';
          
          const wrongOptions = getWrongOptions(correctWord, lessonTitle);
          
          questions.push({
            id: `example-${index}-${Date.now()}`,
            question: `Complete the sentence: "${sentenceWithBlank.join(' ')}"`,
            options: [correctWord, ...wrongOptions].sort(() => Math.random() - 0.5),
            correctAnswer: correctWord,
            lesson: lessonTitle,
            type: 'fill_blank'
          });
        }
      }
    });

    return questions;
  };

  // تولید سوال از تمرین‌های موجود
  const generateExerciseQuestion = (section, lessonTitle) => {
    if (section.content && section.content.question && section.content.options) {
      return {
        id: `exercise-${Date.now()}-${Math.random()}`,
        question: section.content.question,
        options: [...section.content.options].sort(() => Math.random() - 0.5),
        correctAnswer: section.content.correctAnswer,
        lesson: lessonTitle,
        type: 'multiple_choice'
      };
    }
    return null;
  };

  // تولید گزینه‌های غلط
  const getWrongOptions = (correctWord, lessonTitle) => {
    const commonWrong = {
      'is': ['are', 'am', 'was'],
      'are': ['is', 'am', 'were'], 
      'am': ['is', 'are', 'was'],
      'was': ['is', 'were', 'am'],
      'were': ['was', 'are', 'is'],
      'have': ['has', 'had', 'is'],
      'has': ['have', 'had', 'is'],
      'had': ['have', 'has', 'was'],
      'do': ['does', 'did', 'is'],
      'does': ['do', 'did', 'is'],
      'did': ['do', 'does', 'was']
    };

    return commonWrong[correctWord] || ['option1', 'option2', 'option3'];
  };

  // سوالات عمومی برای وقتی که درسی کامل نشده
  const getGeneralQuestions = (level) => {
    const generalQuestions = {
      beginner: [
        {
          id: 'gen-b-1',
          question: "Choose the correct verb: She ___ to school every day.",
          options: ["go", "goes", "going", "went"],
          correctAnswer: "goes",
          lesson: "General Beginner",
          type: "multiple_choice"
        },
        {
          id: 'gen-b-2', 
          question: "What is the plural of 'child'?",
          options: ["childs", "children", "childes", "child"],
          correctAnswer: "children",
          lesson: "General Beginner",
          type: "multiple_choice"
        },
        {
          id: 'gen-b-3',
          question: "Complete the sentence: I ___ a book right now.",
          options: ["read", "reading", "am reading", "reads"],
          correctAnswer: "am reading",
          lesson: "General Beginner",
          type: "multiple_choice"
        },
        {
          id: 'gen-b-4',
          question: "Which word is a noun?",
          options: ["run", "beautiful", "quickly", "house"],
          correctAnswer: "house",
          lesson: "General Beginner",
          type: "multiple_choice"
        },
        {
          id: 'gen-b-5',
          question: "Choose the correct article: I saw ___ elephant at the zoo.",
          options: ["a", "an", "the", "-"],
          correctAnswer: "an",
          lesson: "General Beginner",
          type: "multiple_choice"
        }
      ],
      intermediate: [
        {
          id: 'gen-i-1',
          question: "Choose the correct conditional: If I had known, I ___ come.",
          options: ["would have", "will have", "would", "had"],
          correctAnswer: "would have",
          lesson: "General Intermediate", 
          type: "multiple_choice"
        },
        {
          id: 'gen-i-2',
          question: "Which sentence uses the passive voice correctly?",
          options: [
            "The cake was eaten by the children.",
            "The children eaten the cake.",
            "The cake eaten by the children.",
            "The children was eaten the cake."
          ],
          correctAnswer: "The cake was eaten by the children.",
          lesson: "General Intermediate",
          type: "multiple_choice"
        },
        {
          id: 'gen-i-3',
          question: "Choose the correct phrasal verb: Please ___ the light when you leave.",
          options: ["turn off", "turn out", "turn down", "turn over"],
          correctAnswer: "turn off",
          lesson: "General Intermediate",
          type: "multiple_choice"
        },
        {
          id: 'gen-i-4',
          question: "Which sentence uses present perfect correctly?",
          options: [
            "I have seen that movie yesterday",
            "I saw that movie already",
            "I have seen that movie",
            "I see that movie"
          ],
          correctAnswer: "I have seen that movie",
          lesson: "General Intermediate",
          type: "multiple_choice"
        }
      ],
      advanced: [
        {
          id: 'gen-a-1',
          question: "Identify the subjunctive mood: I wish I ___ there.",
          options: ["was", "were", "am", "be"],
          correctAnswer: "were",
          lesson: "General Advanced",
          type: "multiple_choice"
        },
        {
          id: 'gen-a-2',
          question: "Choose the correct inversion: ___ should you touch that button.",
          options: [
            "Under no circumstances",
            "Never no circumstances",
            "In no circumstances",
            "At no circumstances"
          ],
          correctAnswer: "Under no circumstances",
          lesson: "General Advanced",
          type: "multiple_choice"
        },
        {
          id: 'gen-a-3',
          question: "Which sentence uses the past perfect continuous correctly?",
          options: [
            "I had been working for 5 hours when she called",
            "I have been working for 5 hours when she called",
            "I was working for 5 hours when she called",
            "I worked for 5 hours when she called"
          ],
          correctAnswer: "I had been working for 5 hours when she called",
          lesson: "General Advanced",
          type: "multiple_choice"
        },
        {
          id: 'gen-a-4',
          question: "Identify the mixed conditional: If I had studied harder, I would have a better job now.",
          options: [
            "If I had studied harder",
            "I would have a better job now",
            "The entire sentence",
            "studied harder"
          ],
          correctAnswer: "The entire sentence",
          lesson: "General Advanced",
          type: "multiple_choice"
        },
        {
          id: 'gen-a-5',
          question: "Choose the correct participle clause: ___ by the news, she couldn't speak.",
          options: [
            "Shocking",
            "Shocked",
            "Having shocked",
            "Being shock"
          ],
          correctAnswer: "Shocked",
          lesson: "General Advanced",
          type: "multiple_choice"
        }
      ],
      adaptive: [
        {
          id: 'gen-adapt-1',
          question: "Choose the correct verb form: They ___ playing football when it started to rain.",
          options: ["are", "were", "was", "is"],
          correctAnswer: "were",
          lesson: "General Grammar",
          type: "multiple_choice"
        },
        {
          id: 'gen-adapt-2',
          question: "Which sentence is correct?",
          options: [
            "She don't like coffee",
            "She doesn't likes coffee", 
            "She doesn't like coffee",
            "She not like coffee"
          ],
          correctAnswer: "She doesn't like coffee",
          lesson: "General Grammar",
          type: "multiple_choice"
        }
      ]
    };

    return generalQuestions[level] || generalQuestions.beginner;
  };

  const handleAnswerSelect = (questionIndex, answer) => {
    if (testQuestions.length === 0) return;

    const isCorrect = answer === testQuestions[questionIndex].correctAnswer;
    onAnswerSelect(questionIndex, answer, isCorrect);
    
    if (questionIndex < testQuestions.length - 1) {
      setCurrentQuestion(questionIndex + 1);
    } else {
      onCompleteTest(testAnswers, testQuestions);
    }
  };

  if (testQuestions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto text-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Generating test questions based on your progress...</p>
      </div>
    );
  }

  const currentQ = testQuestions[currentQuestion];

  return (
    <div className="max-w-4xl mx-auto">
      <header className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl text-white p-6 mb-6">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h1 className="text-2xl font-bold mb-2">{currentTest.title}</h1>
            <p className="text-red-100">
              Based on your completed lessons • {testQuestions.length} questions • {currentTest.duration} minutes
            </p>
            <div className="mt-2 text-red-200 text-sm">
              📚 Test generated from your learning progress
            </div>
          </div>
          <button
            onClick={onExitTest}
            className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors text-sm"
          >
            ← Exit Test
          </button>
        </div>

        <div className="flex items-center justify-between mt-6 text-sm">
          <div className="text-red-100">
            Question {currentQuestion + 1} of {testQuestions.length}
          </div>
          <div className="text-red-100">
            From: {currentQ.lesson}
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white/20 rounded-full h-2 mt-4">
          <div 
            className="bg-white h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / testQuestions.length) * 100}%` }}
          ></div>
        </div>
      </header>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {currentQ.question}
          </h3>
          <div className="flex gap-2">
            <span className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm font-medium">
              Q{currentQuestion + 1}
            </span>
            <span className="bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">
              {currentQ.lesson}
            </span>
          </div>
        </div>
        
        <div className="space-y-3">
          {currentQ.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(currentQuestion, option)}
              className={`w-full text-left p-4 border-2 rounded-lg transition-all duration-200 ${
                testAnswers[currentQuestion] === option
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100'
                  : 'border-gray-300 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center">
                <span className="w-6 h-6 rounded-full border-2 border-gray-400 mr-3 flex items-center justify-center text-sm">
                  {String.fromCharCode(65 + index)}
                </span>
                {option}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={() => currentQuestion > 0 && setCurrentQuestion(currentQuestion - 1)}
          disabled={currentQuestion === 0}
          className="bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          ← Previous
        </button>
        
        <div className="text-center">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Progress: {Math.round(((currentQuestion + 1) / testQuestions.length) * 100)}%
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-500">
            {currentQuestion + 1} of {testQuestions.length}
          </div>
        </div>
        
        <button
          onClick={() => {
            if (currentQuestion < testQuestions.length - 1) {
              setCurrentQuestion(currentQuestion + 1);
            } else {
              onCompleteTest(testAnswers, testQuestions);
            }
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          {currentQuestion === testQuestions.length - 1 ? 'Finish Test' : 'Next'} →
        </button>
      </div>
    </div>
  );
};

const CourseGrammarPanel = ({ courseId, grammarLessons, userId }) => {
  const [userProgress, setUserProgress] = useState({});
  const [currentLesson, setCurrentLesson] = useState(null);
  const [activeTab, setActiveTab] = useState('list');
  const [exerciseAnswers, setExerciseAnswers] = useState({});
  const [exerciseFeedback, setExerciseFeedback] = useState({});
  const [exerciseStartTimes, setExerciseStartTimes] = useState({});
  const [userStats, setUserStats] = useState({
    totalPoints: 0,
    completedLessons: 0,
    streak: 0,
    level: 'Beginner',
    totalTimeSpent: 0,
    accuracy: 75
  });
  const [reviewQueue, setReviewQueue] = useState([]);
  const [analytics, setAnalytics] = useState({
    weakAreas: [
      { topic: 'Present Perfect', accuracy: 65 },
      { topic: 'Conditionals', accuracy: 70 },
      { topic: 'Passive Voice', accuracy: 60 }
    ],
    improvementRate: 15,
    timeSpent: 125,
    accuracy: 75
  });
  const [availableTests, setAvailableTests] = useState([
    {
      id: 1,
      title: "Progress-Based Grammar Test",
      level: "Adaptive",
      questions: 10,
      duration: 20,
      completed: false,
      score: null,
      type: 'adaptive',
      description: "Test based on lessons you've completed"
    },
    {
      id: 2,
      title: "Beginner Level Test", 
      level: "A1-A2",
      questions: 15,
      duration: 25,
      completed: false,
      score: null,
      type: 'beginner',
      description: "General beginner level questions"
    },
    {
      id: 3,
      title: "Intermediate Level Test",
      level: "B1-B2", 
      questions: 20,
      duration: 35,
      completed: false,
      score: null,
      type: 'intermediate',
      description: "General intermediate level questions"
    },
    {
      id: 4,
      title: "Advanced Level Test",
      level: "C1-C2",
      questions: 25,
      duration: 45,
      completed: false,
      score: null,
      type: 'advanced',
      description: "Advanced grammar challenges"
    }
  ]);
  const [currentTest, setCurrentTest] = useState(null);
  const [testAnswers, setTestAnswers] = useState({});
  const [currentTestQuestions, setCurrentTestQuestions] = useState([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [studentGrades, setStudentGrades] = useState([]);
  const [overallStats, setOverallStats] = useState({
    totalLessons: 0,
    completedLessons: 0,
    averageScore: 0,
    totalTimeSpent: 0,
    gradeDistribution: {}
  });

  const BASE_URL = "https://englishapp-bf4s.onrender.com/api";

  // بارگذاری پیشرفت کاربر از دیتابیس
  useEffect(() => {
    const loadUserProgress = async () => {
      try {
        console.log('🟡 Loading grammar progress from database...', { courseId, userId });
        
        const response = await fetch(`${BASE_URL}/courses/${courseId}/student-grammar-progress/${userId}`);
        
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.progress) {
            console.log('✅ Grammar progress loaded:', data.progress.length, 'records');
            
            const progressMap = {};
            data.progress.forEach(progress => {
              progressMap[progress.lessonId] = progress;
            });
            
            setUserProgress(progressMap);
            setStudentGrades(data.progress);
            setOverallStats(data.overallStats || {});
            updateUserStats(progressMap);
          }
        } else if (response.status === 404) {
          console.log('🟡 No grammar progress found in database, checking localStorage');
          loadFromLocalStorage();
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      } catch (error) {
        console.error('❌ Error loading grammar progress from database:', error);
        loadFromLocalStorage();
      }
    };

    if (userId && courseId) {
      loadUserProgress();
      loadReviewQueue();
    }
  }, [courseId, userId]);

  // Fallback: بارگذاری از localStorage
  const loadFromLocalStorage = () => {
    try {
      const savedProgress = localStorage.getItem(`grammar-progress-${userId}-${courseId}`);
      if (savedProgress) {
        const progressData = JSON.parse(savedProgress);
        setUserProgress(progressData);
        updateUserStats(progressData);
        
        // ایجاد studentGrades از progressData
        const grades = Object.entries(progressData).map(([lessonId, progress]) => ({
          lessonId,
          lessonTitle: progress.lessonTitle || 'Unknown Lesson',
          progress: progress.progress || 0,
          score: progress.score || 0,
          grade: progress.overallGrade || 'F',
          attempts: progress.attempts || 0,
          lastAttempt: progress.lastAttempt,
          timeSpent: progress.timeSpent || 0
        }));
        setStudentGrades(grades);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  };

  // بارگذاری صف مرور
  const loadReviewQueue = () => {
    const savedQueue = localStorage.getItem(`grammar-review-queue-${userId}`);
    if (savedQueue) {
      setReviewQueue(JSON.parse(savedQueue));
    }
  };

  // به روزرسانی آمار کاربر
  const updateUserStats = (progressMap) => {
    const completedLessons = Object.values(progressMap).filter(p => p.progress >= 90).length;
    const totalPoints = Object.values(progressMap).reduce((acc, curr) => acc + (curr.score || 0), 0);
    const totalTimeSpent = Object.values(progressMap).reduce((acc, curr) => acc + (curr.timeSpent || 0), 0);
    
    setUserStats(prev => ({
      ...prev,
      completedLessons,
      totalPoints,
      totalTimeSpent,
      level: completedLessons >= 10 ? 'Advanced' : completedLessons >= 5 ? 'Intermediate' : 'Beginner'
    }));
  };

  // ذخیره پیشرفت کاربر در دیتابیس
  const saveUserProgressToDB = async (lessonId, progressData) => {
    try {
      console.log('🟡 Saving grammar progress to database...', { lessonId, progressData });
      
      const response = await fetch(`${BASE_URL}/courses/${courseId}/grammar-progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId: userId,
          lessonId: lessonId,
          progressData: progressData
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Grammar progress saved successfully to database');
        setUserProgress(prev => ({
          ...prev,
          [lessonId]: progressData
        }));
        updateUserStats({ ...userProgress, [lessonId]: progressData });
        
        // رفرش لیست نمرات
        setTimeout(() => {
          loadStudentGrades();
        }, 500);
        
        return true;
      } else if (response.status === 404 || response.status === 500) {
        console.log('🟡 Backend not available, using localStorage fallback');
        saveToLocalStorage(lessonId, progressData);
        return true;
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Error saving grammar progress to database:', error);
      // Fallback به localStorage
      saveToLocalStorage(lessonId, progressData);
      return true;
    }
  };

  // Fallback: ذخیره در localStorage
  const saveToLocalStorage = (lessonId, progressData) => {
    try {
      const key = `grammar-progress-${userId}-${courseId}`;
      const existing = JSON.parse(localStorage.getItem(key) || '{}');
      existing[lessonId] = progressData;
      localStorage.setItem(key, JSON.stringify(existing));
      setUserProgress(existing);
      updateUserStats(existing);
    } catch (error) {
      console.error('❌ Error saving to localStorage:', error);
    }
  };

  // بارگذاری نمرات از دیتابیس
  const loadStudentGrades = async () => {
    try {
      const response = await fetch(`${BASE_URL}/courses/${courseId}/student-grades/${userId}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStudentGrades(data.grades || []);
          setOverallStats(data.overallStats || {});
        }
      }
    } catch (error) {
      console.error('Error loading student grades:', error);
    }
  };

  // شروع تست
  const startTest = async (testId) => {
    try {
      console.log('🟡 Starting test:', testId);
      
      const test = availableTests.find(t => t.id === testId);
      if (!test) {
        throw new Error('Test not found');
      }

      // تولید سوالات و ذخیره آنها
      const questions = generateTestQuestions(test.type, userProgress, grammarLessons);
      setCurrentTestQuestions(questions);

      const testState = {
        testId,
        startTime: new Date().toISOString(),
        answers: {},
        currentQuestion: 0,
        completed: false,
        timeSpent: 0
      };
      
      const success = await saveUserProgressToDB(`test_${testId}`, {
        testState: testState,
        progress: 0,
        score: 0,
        attempts: 1,
        lastAttempt: new Date().toISOString()
      });

      if (success) {
        setCurrentTest(test);
        setActiveTab('test');
        setSuccessMessage(`Test "${test.title}" started!`);
      }

    } catch (error) {
      console.error('❌ Error starting test:', error);
      setError('Failed to start test. Please try again.');
    }
  };

  // ثبت پاسخ تست
  const submitTestAnswer = async (questionIndex, answer, isCorrect) => {
    try {
      if (!currentTest) return;

      const lessonId = `test_${currentTest.id}`;
      const currentProgress = userProgress[lessonId] || {};
      const currentTestState = currentProgress.testState || {};
      
      const updatedTestState = {
        ...currentTestState,
        answers: {
          ...currentTestState.answers,
          [questionIndex]: {
            answer,
            isCorrect,
            timestamp: new Date().toISOString()
          }
        },
        currentQuestion: questionIndex + 1
      };

      const totalQuestions = currentTest.questions;
      const progress = Math.round((Object.keys(updatedTestState.answers).length / totalQuestions) * 100);

      await saveUserProgressToDB(lessonId, {
        ...currentProgress,
        testState: updatedTestState,
        progress: progress,
        lastAttempt: new Date().toISOString()
      });

      setTestAnswers(prev => ({
        ...prev,
        [questionIndex]: answer
      }));

    } catch (error) {
      console.error('❌ Error submitting test answer:', error);
    }
  };

  // اتمام تست و محاسبه نمره
  const completeTest = async (allAnswers, testQuestions) => {
    try {
      if (!currentTest) return;

      console.log('🟡 Completing adaptive test:', currentTest.id);
      
      // محاسبه نمره واقعی
      const totalQuestions = Object.keys(allAnswers).length;
      let correctAnswers = 0;
      
      // مقایسه با پاسخ‌های صحیح واقعی
      Object.entries(allAnswers).forEach(([questionIndex, answer]) => {
        const question = testQuestions[parseInt(questionIndex)];
        if (question && answer === question.correctAnswer) {
          correctAnswers++;
        }
      });
      
      const score = Math.round((correctAnswers / totalQuestions) * 100);
      const timeSpent = Math.floor(Math.random() * 300) + 300; // 5-10 minutes

      const testResult = {
        testId: currentTest.id,
        score,
        totalQuestions,
        correctAnswers,
        timeSpent,
        completed: true,
        submittedAt: new Date().toISOString(),
        type: 'adaptive_progress_based',
        answers: allAnswers
      };

      await saveUserProgressToDB(`test_${currentTest.id}`, {
        ...userProgress[`test_${currentTest.id}`],
        progress: 100,
        score: score,
        completed: true,
        testResult: testResult,
        lastAttempt: new Date().toISOString(),
        attempts: (userProgress[`test_${currentTest.id}`]?.attempts || 0) + 1
      });

      const updatedTests = availableTests.map(t => 
        t.id === currentTest.id 
          ? { ...t, completed: true, score }
          : t
      );
      
      setAvailableTests(updatedTests);
      setSuccessMessage(`Test completed! Your score: ${score}% - Based on your learning progress`);
      setCurrentTest(null);
      setCurrentTestQuestions([]);
      setTestAnswers({});
      setActiveTab('list');

      // رفرش نمرات
      setTimeout(() => {
        loadStudentGrades();
      }, 1000);

    } catch (error) {
      console.error('❌ Error completing test:', error);
      setError('Failed to complete test. Please try again.');
    }
  };

  // تابع تولید سوالات تست (مشابه TestPage)
  const generateTestQuestions = (testLevel, progress, lessons) => {
    const completedLessons = lessons.filter(lesson => {
      const lessonId = lesson.id || lesson._id;
      return progress[lessonId] && progress[lessonId].progress >= 70;
    });

    console.log('📊 Completed lessons for test:', completedLessons.length);

    if (completedLessons.length === 0) {
      return getGeneralQuestions(testLevel);
    }

    let questions = [];
    
    completedLessons.forEach(lesson => {
      const lessonQuestions = generateQuestionsFromLesson(lesson, testLevel);
      questions = [...questions, ...lessonQuestions];
    });

    if (questions.length < 5) {
      const generalQuestions = getGeneralQuestions(testLevel);
      questions = [...questions, ...generalQuestions.slice(0, 5 - questions.length)];
    }

    return questions.sort(() => Math.random() - 0.5).slice(0, 10);
  };

  const generateQuestionsFromLesson = (lesson, testLevel) => {
    const questions = [];
    const lessonId = lesson.id || lesson._id;

    if (lesson.sections) {
      lesson.sections.forEach(section => {
        if (section.type === 'formula' && section.content) {
          const formulaQuestion = generateFormulaQuestion(section, lesson.title);
          if (formulaQuestion) questions.push(formulaQuestion);
        }
        else if (section.type === 'examples' && section.content && section.content.items) {
          const exampleQuestions = generateExampleQuestions(section, lesson.title);
          questions.push(...exampleQuestions);
        }
        else if (section.type === 'exercise' && section.content) {
          const exerciseQuestion = generateExerciseQuestion(section, lesson.title);
          if (exerciseQuestion) questions.push(exerciseQuestion);
        }
      });
    }

    return questions;
  };

  const generateFormulaQuestion = (section, lessonTitle) => {
    if (!section.content.positive) return null;

    const formula = section.content.positive;
    const tenseMatch = formula.match(/(am|is|are|was|were|have|has|had|will|do|does|did)/i);
    
    if (tenseMatch) {
      const tense = tenseMatch[1].toLowerCase();
      const questions = {
        'am': 'Present Continuous',
        'is': 'Present Continuous', 
        'are': 'Present Continuous',
        'was': 'Past Continuous',
        'were': 'Past Continuous',
        'have': 'Present Perfect',
        'has': 'Present Perfect',
        'had': 'Past Perfect',
        'will': 'Future Simple',
        'do': 'Present Simple',
        'does': 'Present Simple',
        'did': 'Past Simple'
      };

      return {
        id: `formula-${Date.now()}-${Math.random()}`,
        question: `Which tense is used in this structure: "${formula}"?`,
        options: Object.values(questions).filter((v, i, a) => a.indexOf(v) === i),
        correctAnswer: questions[tense],
        lesson: lessonTitle,
        type: 'tense_identification'
      };
    }

    return null;
  };

  const generateExampleQuestions = (section, lessonTitle) => {
    const questions = [];
    
    section.content.items.forEach((example, index) => {
      if (example.sentence && example.translation) {
        const words = example.sentence.split(' ');
        if (words.length > 4) {
          const blankIndex = Math.floor(Math.random() * (words.length - 2)) + 1;
          const correctWord = words[blankIndex];
          const sentenceWithBlank = [...words];
          sentenceWithBlank[blankIndex] = '______';
          
          const wrongOptions = getWrongOptions(correctWord, lessonTitle);
          
          questions.push({
            id: `example-${index}-${Date.now()}`,
            question: `Complete the sentence: "${sentenceWithBlank.join(' ')}"`,
            options: [correctWord, ...wrongOptions].sort(() => Math.random() - 0.5),
            correctAnswer: correctWord,
            lesson: lessonTitle,
            type: 'fill_blank'
          });
        }
      }
    });

    return questions;
  };

  const generateExerciseQuestion = (section, lessonTitle) => {
    if (section.content && section.content.question && section.content.options) {
      return {
        id: `exercise-${Date.now()}-${Math.random()}`,
        question: section.content.question,
        options: [...section.content.options].sort(() => Math.random() - 0.5),
        correctAnswer: section.content.correctAnswer,
        lesson: lessonTitle,
        type: 'multiple_choice'
      };
    }
    return null;
  };

  const getWrongOptions = (correctWord, lessonTitle) => {
    const commonWrong = {
      'is': ['are', 'am', 'was'],
      'are': ['is', 'am', 'were'], 
      'am': ['is', 'are', 'was'],
      'was': ['is', 'were', 'am'],
      'were': ['was', 'are', 'is'],
      'have': ['has', 'had', 'is'],
      'has': ['have', 'had', 'is'],
      'had': ['have', 'has', 'was'],
      'do': ['does', 'did', 'is'],
      'does': ['do', 'did', 'is'],
      'did': ['do', 'does', 'was']
    };

    return commonWrong[correctWord] || ['option1', 'option2', 'option3'];
  };

  const getGeneralQuestions = (level) => {
    const generalQuestions = {
      beginner: [
        {
          id: 'gen-b-1',
          question: "Choose the correct verb: She ___ to school every day.",
          options: ["go", "goes", "going", "went"],
          correctAnswer: "goes",
          lesson: "General Beginner",
          type: "multiple_choice"
        }
      ],
      intermediate: [
        {
          id: 'gen-i-1',
          question: "Choose the correct conditional: If I had known, I ___ come.",
          options: ["would have", "will have", "would", "had"],
          correctAnswer: "would have",
          lesson: "General Intermediate", 
          type: "multiple_choice"
        }
      ],
      advanced: [
        {
          id: 'gen-a-1',
          question: "Identify the subjunctive mood: I wish I ___ there.",
          options: ["was", "were", "am", "be"],
          correctAnswer: "were",
          lesson: "General Advanced",
          type: "multiple_choice"
        }
      ],
      adaptive: [
        {
          id: 'gen-adapt-1',
          question: "Choose the correct verb form: They ___ playing football when it started to rain.",
          options: ["are", "were", "was", "is"],
          correctAnswer: "were",
          lesson: "General Grammar",
          type: "multiple_choice"
        }
      ]
    };

    return generalQuestions[level] || generalQuestions.beginner;
  };

  // ثبت پاسخ تمرین گرامر
  const handleExerciseAnswer = async (lesson, section, userAnswer) => {
    try {
      const lessonId = lesson.id || lesson._id;
      const sectionId = section.id || section.order;
      const answerKey = `${lessonId}-${sectionId}`;
      
      if (!exerciseStartTimes[answerKey]) {
        setExerciseStartTimes(prev => ({
          ...prev,
          [answerKey]: Date.now()
        }));
      }

      let isCorrect = false;
      if (section.type === 'exercise') {
        isCorrect = userAnswer === section.content.correctAnswer;
      } else if (section.type === 'multiple_choice') {
        isCorrect = userAnswer === section.content.correctAnswer;
      }

      const startTime = exerciseStartTimes[answerKey];
      const timeSpent = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;

      const currentProgress = userProgress[lessonId] || {
        completedSections: [],
        progress: 0,
        score: 0,
        attempts: 0,
        sectionScores: [],
        quizResults: [],
        timeSpent: 0,
        performanceStats: {
          averageScore: 0,
          totalTimeSpent: 0,
          completionRate: 0
        }
      };

      const sectionScore = {
        sectionId: sectionId.toString(),
        sectionType: section.type,
        score: isCorrect ? 100 : 0,
        maxScore: 100,
        timeSpent: timeSpent,
        completed: true,
        answers: { [sectionId]: userAnswer },
        submittedAt: new Date().toISOString()
      };

      const updatedSectionScores = [
        ...currentProgress.sectionScores.filter(s => s.sectionId !== sectionId.toString()),
        sectionScore
      ];

      const overallScore = updatedSectionScores.length > 0 
        ? Math.round(updatedSectionScores.reduce((sum, s) => sum + s.score, 0) / updatedSectionScores.length)
        : 0;

      const getLetterGrade = (score) => {
        if (score >= 95) return 'A+';
        if (score >= 90) return 'A';
        if (score >= 85) return 'B+';
        if (score >= 80) return 'B';
        if (score >= 75) return 'C+';
        if (score >= 70) return 'C';
        if (score >= 60) return 'D';
        return 'F';
      };

      const progressData = {
        ...currentProgress,
        completedSections: [...new Set([...currentProgress.completedSections, sectionId.toString()])],
        progress: Math.min(100, (currentProgress.completedSections.length + 1) / (lesson.sections?.length || 1) * 100),
        score: Math.max(currentProgress.score, overallScore),
        attempts: currentProgress.attempts + 1,
        lastAttempt: new Date().toISOString(),
        sectionScores: updatedSectionScores,
        timeSpent: (currentProgress.timeSpent || 0) + timeSpent,
        overallGrade: getLetterGrade(overallScore),
        performanceStats: {
          averageScore: overallScore,
          totalTimeSpent: (currentProgress.performanceStats?.totalTimeSpent || 0) + timeSpent,
          completionRate: Math.round(((currentProgress.completedSections.length + 1) / (lesson.sections?.length || 1)) * 100),
          weakAreas: currentProgress.performanceStats?.weakAreas || [],
          strongAreas: currentProgress.performanceStats?.strongAreas || []
        }
      };

      await saveUserProgressToDB(lessonId, progressData);

      return isCorrect;

    } catch (error) {
      console.error('❌ Error handling exercise answer:', error);
      return false;
    }
  };

  // بررسی پاسخ تمرین
  const checkExerciseAnswer = async (lesson, section) => {
    try {
      const lessonId = lesson.id || lesson._id;
      const sectionId = section.id || section.order;
      const answerKey = `${lessonId}-${sectionId}`;
      const userAnswer = exerciseAnswers[answerKey];

      if (!userAnswer) {
        setExerciseFeedback(prev => ({
          ...prev,
          [answerKey]: { correct: false, message: 'Please select an answer' }
        }));
        return;
      }

      const isCorrect = await handleExerciseAnswer(lesson, section, userAnswer);

      if (isCorrect) {
        setExerciseFeedback(prev => ({
          ...prev,
          [answerKey]: { 
            correct: true, 
            message: section.content.explanation || 'Correct! Well done!' 
          }
        }));
        setSuccessMessage('✅ Correct answer! Progress saved.');
      } else {
        setExerciseFeedback(prev => ({
          ...prev,
          [answerKey]: { 
            correct: false, 
            message: section.content.explanation || 'Incorrect. Try again!' 
          }
        }));
      }

    } catch (error) {
      console.error('❌ Error checking exercise answer:', error);
      setError('Failed to check answer. Please try again.');
    }
  };

  // مدیریت پاسخ‌های تمرین‌ها
  const handleExerciseAnswerChange = (lessonId, sectionId, answer) => {
    setExerciseAnswers(prev => ({
      ...prev,
      [`${lessonId}-${sectionId}`]: answer
    }));
  };

  const getProgress = (lessonId) => {
    return userProgress[lessonId]?.progress || 0;
  };

  const getLevelColor = (level) => {
    const colors = {
      A1: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      A2: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      B1: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      B2: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      C1: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      C2: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    };
    return colors[level] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  };

  // کامپوننت آمار کاربر
  const UserStatsPanel = () => (
    <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl text-white p-6 mb-6">
      <h3 className="text-xl font-bold mb-4">🎯 Your Grammar Progress</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div>
          <div className="text-2xl font-bold">{userStats.totalPoints}</div>
          <div className="text-amber-100 text-sm">Points</div>
        </div>
        <div>
          <div className="text-2xl font-bold">{userStats.completedLessons}</div>
          <div className="text-amber-100 text-sm">Lessons</div>
        </div>
        <div>
          <div className="text-2xl font-bold">{userStats.streak}</div>
          <div className="text-amber-100 text-sm">Day Streak</div>
        </div>
        <div>
          <div className="text-2xl font-bold">{userStats.level}</div>
          <div className="text-amber-100 text-sm">Level</div>
        </div>
      </div>
    </div>
  );

  // کامپوننت تحلیل پیشرفت
  const ProgressAnalytics = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="font-bold text-gray-900 dark:text-white mb-4">📊 Weak Areas</h4>
        <div className="space-y-2">
          {analytics.weakAreas.map((area, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">{area.topic}</span>
              <div className="flex items-center gap-2">
                <span className="text-red-500 text-sm">{area.accuracy}%</span>
                <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${area.accuracy}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h4 className="font-bold text-gray-900 dark:text-white mb-4">📈 Progress Overview</h4>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Overall Accuracy</span>
              <span>{analytics.accuracy}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{ width: `${analytics.accuracy}%` }}
              ></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Improvement Rate</span>
              <span className="text-green-500">+{analytics.improvementRate}%</span>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
              <span>Time Spent</span>
              <span>{Math.floor(analytics.timeSpent / 60)}h {analytics.timeSpent % 60}m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // کامپوننت سیستم مرور
  const ReviewSystem = () => (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">🔄 Review Schedule</h3>
      {reviewQueue.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">No items scheduled for review</p>
      ) : (
        <div className="space-y-3">
          {reviewQueue.slice(0, 3).map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
              <span className="text-gray-700 dark:text-gray-300">Review Item #{index + 1}</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Due: {new Date(item.nextReview).toLocaleDateString()}
              </span>
            </div>
          ))}
          {reviewQueue.length > 3 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              +{reviewQueue.length - 3} more items in review queue
            </p>
          )}
        </div>
      )}
    </div>
  );

  // کامپوننت آزمون‌ها
  const GrammarTests = () => (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">🎯 Grammar Tests</h3>
      <div className="grid gap-4">
        {availableTests.map(test => (
          <div key={test.id} className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">{test.title}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {test.description} • Level: {test.level} • {test.questions} questions • {test.duration} min
              </p>
              {test.completed && (
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                  Score: {test.score}% • Completed
                </p>
              )}
            </div>
            <button 
              onClick={() => startTest(test.id)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                test.completed 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {test.completed ? `Retake (${test.score}%)` : 'Start Test'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // کامپوننت یادگیری تطبیقی
  const AdaptiveLearningSystem = () => {
    const recommendedLessons = grammarLessons
      .filter(lesson => {
        const progress = getProgress(lesson.id || lesson._id);
        return progress < 30 && lesson.level === userStats.level;
      })
      .slice(0, 2);

    return (
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white p-6 mb-6">
        <h3 className="text-xl font-bold mb-4">🤖 Recommended For You</h3>
        <div className="space-y-3">
          {recommendedLessons.map(lesson => (
            <div key={lesson.id || lesson._id} className="bg-white/20 p-3 rounded-lg">
              <h4 className="font-semibold">{lesson.title}</h4>
              <p className="text-green-100 text-sm">{lesson.description || 'Practice this topic to improve your skills'}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-green-200 text-xs">Level: {lesson.level}</span>
                <button 
                  onClick={() => {
                    setCurrentLesson(lesson);
                    setActiveTab('viewer');
                  }}
                  className="bg-white text-green-600 px-3 py-1 rounded text-xs font-medium hover:bg-green-100 transition-colors"
                >
                  Start
                </button>
              </div>
            </div>
          ))}
          {recommendedLessons.length === 0 && (
            <p className="text-green-100 text-center">Great job! You're making excellent progress on all recommended lessons.</p>
          )}
        </div>
      </div>
    );
  };

  // کامپوننت نمایش نمرات و آمار
  const GradebookPanel = () => {
    const getAllGrades = () => {
      const grades = [];
      
      // افزودن نمرات دروس
      grammarLessons.forEach(lesson => {
        const progress = userProgress[lesson.id || lesson._id];
        if (progress) {
          grades.push({
            type: 'lesson',
            id: lesson.id || lesson._id,
            title: progress.lessonTitle || lesson.title,
            progress: progress.progress || 0,
            score: progress.score || 0,
            grade: progress.overallGrade || 'F',
            attempts: progress.attempts || 0,
            lastAttempt: progress.lastAttempt,
            timeSpent: progress.timeSpent || 0,
            sectionScores: progress.sectionScores || []
          });
        }
      });
      
      // افزودن نمرات تست‌ها
      availableTests.forEach(test => {
        const testProgress = userProgress[`test_${test.id}`];
        if (testProgress && testProgress.testResult) {
          grades.push({
            type: 'test',
            id: `test_${test.id}`,
            title: test.title,
            progress: testProgress.progress || 0,
            score: testProgress.testResult.score || 0,
            grade: getTestGrade(testProgress.testResult.score),
            attempts: testProgress.attempts || 1,
            lastAttempt: testProgress.lastAttempt,
            timeSpent: testProgress.testResult.timeSpent || 0,
            totalQuestions: testProgress.testResult.totalQuestions,
            correctAnswers: testProgress.testResult.correctAnswers
          });
        }
      });
      
      return grades;
    };
    
    const getTestGrade = (score) => {
      if (score >= 95) return 'A+';
      if (score >= 90) return 'A';
      if (score >= 85) return 'B+';
      if (score >= 80) return 'B';
      if (score >= 75) return 'C+';
      if (score >= 70) return 'C';
      if (score >= 60) return 'D';
      return 'F';
    };

    const grades = studentGrades.length > 0 ? studentGrades : getAllGrades();
    
    // محاسبه آمار شامل تست‌ها
    const lessonGrades = grades.filter(g => g.type === 'lesson');
    const testGrades = grades.filter(g => g.type === 'test');
    
    const calculatedStats = {
      totalLessons: grammarLessons.length,
      completedLessons: lessonGrades.filter(g => g.progress >= 90).length,
      totalTests: availableTests.length,
      completedTests: testGrades.length,
      averageScore: grades.length > 0 
        ? Math.round(grades.reduce((sum, grade) => sum + grade.score, 0) / grades.length)
        : 0,
      totalTimeSpent: grades.reduce((sum, g) => sum + (g.timeSpent || 0), 0),
      gradeDistribution: {
        'A+': grades.filter(g => g.grade === 'A+').length,
        'A': grades.filter(g => g.grade === 'A').length,
        'B+': grades.filter(g => g.grade === 'B+').length,
        'B': grades.filter(g => g.grade === 'B').length,
        'C+': grades.filter(g => g.grade === 'C+').length,
        'C': grades.filter(g => g.grade === 'C').length,
        'D': grades.filter(g => g.grade === 'D').length,
        'F': grades.filter(g => g.grade === 'F').length
      }
    };

    const finalStats = { ...calculatedStats, ...overallStats };
    
    const getGradeColor = (grade) => {
      const colors = {
        'A+': 'bg-green-500 text-white',
        'A': 'bg-green-400 text-white',
        'B+': 'bg-blue-400 text-white',
        'B': 'bg-blue-500 text-white',
        'C+': 'bg-yellow-400 text-white',
        'C': 'bg-yellow-500 text-white',
        'D': 'bg-orange-500 text-white',
        'F': 'bg-red-500 text-white'
      };
      return colors[grade] || 'bg-gray-500 text-white';
    };

    const getTypeIcon = (type) => {
      return type === 'test' ? '🎯' : '📚';
    };

    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">📊 Gradebook & Performance</h3>
        
        {/* آمار پیشرفته */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{finalStats.averageScore}%</div>
            <div className="text-blue-100 text-sm">Overall Average</div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">
              {finalStats.completedLessons}/{finalStats.totalLessons}
            </div>
            <div className="text-green-100 text-sm">Lessons Completed</div>
          </div>
          <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">
              {finalStats.completedTests}/{finalStats.totalTests}
            </div>
            <div className="text-orange-100 text-sm">Tests Completed</div>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">
              {Math.round((finalStats.completedLessons + finalStats.completedTests) / (finalStats.totalLessons + finalStats.totalTests) * 100)}%
            </div>
            <div className="text-purple-100 text-sm">Overall Progress</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Attempts</th>
                <th className="px-4 py-3">Time Spent</th>
                <th className="px-4 py-3">Last Attempt</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((grade, index) => (
                <tr key={index} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-4 py-3">
                    <span className="text-lg">{getTypeIcon(grade.type)}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                    {grade.title}
                    {grade.type === 'test' && (
                      <span className="ml-2 text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 px-2 py-1 rounded-full">
                        Test
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{ width: `${grade.progress}%` }}
                        ></div>
                      </div>
                      <span>{Math.round(grade.progress)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold">{grade.score}%</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getGradeColor(grade.grade)}`}>
                      {grade.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3">{grade.attempts}</td>
                  <td className="px-4 py-3">
                    {grade.timeSpent > 60 
                      ? `${Math.floor(grade.timeSpent / 60)}m ${grade.timeSpent % 60}s`
                      : `${grade.timeSpent}s`
                    }
                  </td>
                  <td className="px-4 py-3">
                    {grade.lastAttempt ? new Date(grade.lastAttempt).toLocaleDateString() : 'Never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {grades.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No grades available yet. Complete some lessons or tests to see your progress!
          </div>
        )}

        {/* خلاصه پیشرفت */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">📚 Lessons Progress</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Completed:</span>
                <span>{finalStats.completedLessons}/{finalStats.totalLessons}</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${(finalStats.completedLessons / finalStats.totalLessons) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">🎯 Tests Progress</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Completed:</span>
                <span>{finalStats.completedTests}/{finalStats.totalTests}</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ width: `${(finalStats.completedTests / finalStats.totalTests) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // کامپوننت نمایش درس
  const LessonViewer = ({ lesson }) => {
    const [completedSections, setCompletedSections] = useState([]);
    const [dragItems, setDragItems] = useState({});

    useEffect(() => {
      const progress = userProgress[lesson.id || lesson._id];
      if (progress) {
        setCompletedSections(progress.completedSections || []);
      }
      
      if (lesson.sections) {
        const newDragItems = {};
        lesson.sections.forEach(section => {
          if (section.type === 'reordering' && section.content.words) {
            newDragItems[section.id || section.order] = [...section.content.words].sort(() => Math.random() - 0.5);
          }
        });
        setDragItems(newDragItems);
      }
    }, [lesson.id, lesson._id, userProgress]);

    const handleSectionComplete = async (sectionId) => {
      if (!completedSections.includes(sectionId)) {
        const newCompletedSections = [...completedSections, sectionId];
        setCompletedSections(newCompletedSections);
        
        const lessonId = lesson.id || lesson._id;
        const currentProgress = userProgress[lessonId] || {
          completedSections: [],
          progress: 0,
          score: 0,
          attempts: 0
        };
        
        const progress = Math.min(100, (newCompletedSections.length / lesson.sections.length) * 100);
        
        const progressData = {
          ...currentProgress,
          completedSections: newCompletedSections,
          progress: progress,
          lastAttempt: new Date().toISOString(),
          attempts: currentProgress.attempts + 1
        };
        
        await saveUserProgressToDB(lessonId, progressData);
      }
    };

    const handleDragStart = (e, sectionId, index) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ sectionId, index }));
    };

    const handleDragOver = (e) => {
      e.preventDefault();
    };

    const handleDrop = (e, sectionId, targetIndex) => {
      e.preventDefault();
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (data.sectionId === sectionId) {
        const newItems = [...dragItems[sectionId]];
        const [movedItem] = newItems.splice(data.index, 1);
        newItems.splice(targetIndex, 0, movedItem);
        setDragItems(prev => ({
          ...prev,
          [sectionId]: newItems
        }));
      }
    };

    const renderSection = (section, index) => {
      const sectionId = section.id || section.order || index;
      const isCompleted = completedSections.includes(sectionId.toString());
      const answerKey = `${lesson.id || lesson._id}-${sectionId}`;
      const feedback = exerciseFeedback[answerKey];

      const sectionContent = () => {
        switch (section.type) {
          case 'explanation':
            return (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                {typeof section.content === 'string' ? 
                  section.content.split('\n').map((line, i) => {
                    if (line.startsWith('## ')) {
                      return <h3 key={i} className="text-lg font-bold text-gray-900 dark:text-white mt-4 mb-2">{line.replace('## ', '')}</h3>;
                    } else if (line.startsWith('### ')) {
                      return <h4 key={i} className="font-bold text-gray-800 dark:text-gray-200 mt-3 mb-1">{line.replace('### ', '')}</h4>;
                    } else if (line.startsWith('- ')) {
                      return <li key={i} className="ml-4 text-gray-600 dark:text-gray-400">{line.replace('- ', '')}</li>;
                    } else if (line.startsWith('**') && line.endsWith('**')) {
                      return <strong key={i} className="text-gray-900 dark:text-white">{line.replace(/\*\*/g, '')}</strong>;
                    } else {
                      return <p key={i} className="mb-2 text-gray-600 dark:text-gray-400">{line}</p>;
                    }
                  })
                  : <p className="text-gray-600 dark:text-gray-400">{JSON.stringify(section.content)}</p>
                }
              </div>
            );

          case 'formula':
            return (
              <div className="space-y-4">
                {section.content.positive && (
                  <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border-2 border-green-200 dark:border-green-600">
                    <h4 className="font-bold text-green-800 dark:text-green-300 mb-2">Positive Form</h4>
                    <code className="bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-300 p-2 rounded text-sm block">
                      {section.content.positive}
                    </code>
                  </div>
                )}
                {section.content.negative && (
                  <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border-2 border-red-200 dark:border-red-600">
                    <h4 className="font-bold text-red-800 dark:text-red-300 mb-2">Negative Form</h4>
                    <code className="bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-300 p-2 rounded text-sm block">
                      {section.content.negative}
                    </code>
                  </div>
                )}
                {section.content.question && (
                  <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border-2 border-blue-200 dark:border-blue-600">
                    <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-2">Question Form</h4>
                    <code className="bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 p-2 rounded text-sm block">
                      {section.content.question}
                    </code>
                  </div>
                )}
              </div>
            );

          case 'examples':
            return (
              <div className="space-y-3">
                {section.content && section.content.items && section.content.items.map((example, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                    <p className="font-medium text-gray-800 dark:text-white text-lg mb-2">{example.sentence}</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm border-t border-gray-200 dark:border-gray-600 pt-2">
                      <span className="font-semibold">Translation:</span> {example.translation}
                    </p>
                  </div>
                ))}
              </div>
            );

          case 'exercise':
            return (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-600">
                <h4 className="font-bold text-yellow-800 dark:text-yellow-200 mb-3">📝 Practice Exercise</h4>
                <p className="text-gray-700 dark:text-gray-300 mb-4 text-lg">{section.content.question}</p>
                
                {section.content.options && section.content.options.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {section.content.options.map((option, optIndex) => (
                      <label key={optIndex} className="flex items-center space-x-3 cursor-pointer p-2 rounded hover:bg-white dark:hover:bg-yellow-800/30 transition-colors">
                        <input 
                          type="radio" 
                          name={`exercise-${lesson.id || lesson._id}-${sectionId}`}
                          value={option}
                          onChange={(e) => handleExerciseAnswerChange(lesson.id || lesson._id, sectionId, e.target.value)}
                          className="text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                        />
                        <span className="text-gray-700 dark:text-gray-300 text-md">{option}</span>
                      </label>
                    ))}
                  </div>
                )}
                
                {feedback && (
                  <div className={`p-3 rounded-lg mb-3 ${
                    feedback.correct 
                      ? 'bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-700' 
                      : 'bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-700'
                  }`}>
                    <p className={`font-medium ${
                      feedback.correct 
                        ? 'text-green-800 dark:text-green-300' 
                        : 'text-red-800 dark:text-red-300'
                    }`}>
                      {feedback.correct ? '✅ ' : '❌ '}{feedback.message}
                    </p>
                  </div>
                )}
                
                <button 
                  onClick={() => checkExerciseAnswer(lesson, section)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm transition-colors font-medium"
                >
                  Check Answer
                </button>
              </div>
            );

          default:
            return (
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-gray-600 dark:text-gray-400">Content type not supported: {section.type}</p>
              </div>
            );
        }
      };

      return (
        <div
          key={sectionId}
          className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border-2 p-6 mb-6 transition-all duration-300 ${
            isCompleted ? 'border-green-200 dark:border-green-600 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-600'
          }`}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                isCompleted 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
              }`}>
                {index + 1}
              </span>
              {section.type === 'explanation' && '📚 Explanation'}
              {section.type === 'formula' && '🧮 Sentence Structure'}
              {section.type === 'examples' && '💡 Examples'}
              {section.type === 'exercise' && '✍️ Practice Exercise'}
            </h3>
            
            {!isCompleted && section.type !== 'exercise' && (
              <button
                onClick={() => handleSectionComplete(sectionId.toString())}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm transition duration-200 font-medium"
              >
                Mark Complete
              </button>
            )}
            {isCompleted && (
              <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                ✅ Completed
              </span>
            )}
          </div>

          <div className="mt-4">
            {sectionContent()}
          </div>
        </div>
      );
    };

    const totalSections = lesson.sections ? lesson.sections.length : 0;
    const progress = totalSections > 0 ? (completedSections.length / totalSections) * 100 : 0;

    return (
      <div className="max-w-4xl mx-auto">
        <header className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-white p-6 mb-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
                Level {lesson.level}
              </span>
              <h1 className="text-2xl font-bold mt-4 mb-2">{lesson.title}</h1>
              <p className="text-blue-100">{lesson.description}</p>
            </div>
            <button
              onClick={() => setActiveTab('list')}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors text-sm"
            >
              ← Back to Lessons
            </button>
          </div>

          <div className="flex items-center justify-between mt-6 text-sm">
            <div className="text-blue-100 flex items-center gap-4">
              <span>⏱️ Duration: {lesson.estimatedDuration || 15} minutes</span>
              <span>📝 Sections: {totalSections}</span>
            </div>
            
            <div className="text-right">
              <div className="text-blue-100 mb-1">
                {Math.round(progress)}% Completed
              </div>
              <div className="w-32 bg-white/20 rounded-full h-2">
                <div
                  className="bg-white h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        </header>

        <div className="space-y-2">
          {lesson.sections && lesson.sections.map((section, index) => renderSection(section, index))}
        </div>

        {totalSections === completedSections.length && totalSections > 0 && (
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white p-6 text-center mt-8">
            <h3 className="text-xl font-bold mb-2">🎉 Lesson Completed!</h3>
            <p className="text-green-100">You have successfully completed all sections of this lesson.</p>
            <button
              onClick={() => setActiveTab('list')}
              className="bg-white text-green-600 px-6 py-2 rounded-lg font-medium mt-4 hover:bg-green-50 transition-colors"
            >
              Continue Learning
            </button>
          </div>
        )}
      </div>
    );
  };

  if (!grammarLessons || grammarLessons.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
        <div className="text-6xl mb-4">📚</div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Grammar Lessons Available</h3>
        <p className="text-gray-600 dark:text-gray-400">
          This course doesn't have any grammar lessons yet. Please check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-w-6xl mx-auto">
      <div className="border-b border-gray-200 dark:border-gray-700 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Grammar Lessons</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Learn and practice English grammar with interactive lessons
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {grammarLessons.length} lessons available
            </div>
          </div>
        </div>
        
        <div className="flex space-x-4 mt-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('list')}
            className={`pb-3 px-4 font-medium ${
              activeTab === 'list'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            📋 Lessons List
          </button>
          {currentLesson && (
            <button
              onClick={() => setActiveTab('viewer')}
              className={`pb-3 px-4 font-medium ${
                activeTab === 'viewer'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              📖 Current Lesson
            </button>
          )}
          {currentTest && (
            <button
              onClick={() => setActiveTab('test')}
              className={`pb-3 px-4 font-medium ${
                activeTab === 'test'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              🎯 Current Test
            </button>
          )}
          <button
            onClick={() => setActiveTab('grades')}
            className={`pb-3 px-4 font-medium ${
              activeTab === 'grades'
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            📊 My Grades
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl m-6 shadow-sm">
          <div className="flex items-center">
            <span className="text-lg mr-2">❌</span>
            <div>
              <strong>Error: </strong> {error}
            </div>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-6 py-4 rounded-xl m-6 shadow-sm">
          <div className="flex items-center">
            <span className="text-lg mr-2">✅</span>
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      <div className="p-6">
        {activeTab === 'list' && (
          <>
            <UserStatsPanel />
            <AdaptiveLearningSystem />
            <ProgressAnalytics />
            <GrammarTests />
            <ReviewSystem />
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">All Grammar Lessons</h3>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Overall Progress: {Math.round(Object.values(userProgress).reduce((acc, curr) => acc + (curr.progress || 0), 0) / grammarLessons.length)}%
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {grammarLessons
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((lesson, index) => {
                    const lessonId = lesson.id || lesson._id || index;
                    const progress = getProgress(lessonId);
                    
                    return (
                      <div
                        key={lessonId}
                        className="bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 p-6 hover:shadow-md transition-shadow duration-200 hover:border-blue-300 dark:hover:border-blue-500"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(lesson.level)}`}>
                            {lesson.level}
                          </span>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {lesson.sections?.length || 0} sections
                          </div>
                        </div>

                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{lesson.title}</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {lesson.description || 'No description available'}
                        </p>

                        <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 mb-3">
                          <span>⏱️ {lesson.estimatedDuration || 15} min</span>
                          <span>🔢 {lesson.order || index + 1}</span>
                        </div>

                        <div className="mb-3">
                          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                            <span>Progress</span>
                            <span>{Math.round(progress)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setCurrentLesson(lesson);
                            setActiveTab('viewer');
                          }}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-2 rounded-lg transition duration-200 font-medium flex items-center justify-center gap-2"
                        >
                          <span>{progress > 0 ? 'Continue' : 'Start'} Learning</span>
                          <span>→</span>
                        </button>
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'viewer' && currentLesson && (
          <div>
            <LessonViewer lesson={currentLesson} />
          </div>
        )}

        {activeTab === 'test' && currentTest && (
          <div>
            <TestPage 
              currentTest={currentTest}
              testAnswers={testAnswers}
              onAnswerSelect={submitTestAnswer}
              onCompleteTest={completeTest}
              onExitTest={() => {
                setCurrentTest(null);
                setCurrentTestQuestions([]);
                setActiveTab('list');
              }}
              userProgress={userProgress}
              grammarLessons={grammarLessons}
              testQuestions={currentTestQuestions}
            />
          </div>
        )}

        {activeTab === 'grades' && (
          <div>
            <GradebookPanel />
            <ProgressAnalytics />
            <ReviewSystem />
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseGrammarPanel;






