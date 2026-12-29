// src/components/WeeklyTest.jsx
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useParams, useNavigate } from 'react-router-dom';

const WeeklyTest = () => {
  const { isDark } = useTheme();
  const { testId } = useParams();
  const navigate = useNavigate();
  
  const [test, setTest] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [result, setResult] = useState(null);

  // Mock test data
  const mockTest = {
    _id: '1',
    title: 'Week 3 Grammar Test',
    description: 'Test your understanding of past tenses and grammar rules',
    timeLimit: 30, // minutes
    passingScore: 70,
    questions: [
      {
        _id: '1',
        question: "Which sentence uses the past perfect tense correctly?",
        options: [
          "I have finished my homework yesterday.",
          "I had finished my homework before she called.",
          "I was finishing my homework when she called.",
          "I finished my homework when she had called."
        ],
        correctAnswer: 1,
        explanation: "The past perfect tense (had + past participle) is used to show an action that was completed before another action in the past."
      },
      {
        _id: '2',
        question: "Choose the correct form: If I ___ you, I would study more.",
        options: [
          "am",
          "was",
          "were",
          "be"
        ],
        correctAnswer: 2,
        explanation: "In hypothetical situations, we use 'were' for all subjects in the second conditional."
      },
      {
        _id: '3',
        question: "Which word is a countable noun?",
        options: [
          "water",
          "information",
          "advice",
          "book"
        ],
        correctAnswer: 3,
        explanation: "'Book' is a countable noun because we can count books (one book, two books)."
      }
    ]
  };

  useEffect(() => {
    // In a real app, you would fetch the test data from an API
    setTest(mockTest);
    setTimeLeft(mockTest.timeLimit * 60); // Convert to seconds
  }, [testId]);

  const startTest = () => {
    setTestStarted(true);
    // Start timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          submitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleAnswer = (questionIndex, selectedOption) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = {
      question: test.questions[questionIndex]._id,
      selectedAnswer: selectedOption,
      correct: selectedOption === test.questions[questionIndex].correctAnswer
    };
    setAnswers(newAnswers);
  };

  const submitTest = () => {
    const score = calculateScore();
    const testResult = {
      score: score,
      totalQuestions: test.questions.length,
      correctAnswers: answers.filter(a => a.correct).length,
      passed: score >= test.passingScore,
      timeSpent: test.timeLimit * 60 - timeLeft
    };
    
    setResult(testResult);
    setTestCompleted(true);
    setTestStarted(false);
  };

  const calculateScore = () => {
    if (answers.length === 0) return 0;
    const correctCount = answers.filter(answer => answer.correct).length;
    return Math.round((correctCount / test.questions.length) * 100);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!test) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading test...</p>
          </div>
        </div>
      </div>
    );
  }

  if (testCompleted && result) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="text-center">
              <div className={`text-6xl mb-4 ${result.passed ? 'text-green-500' : 'text-red-500'}`}>
                {result.passed ? '🎉' : '😔'}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {result.passed ? 'Congratulations!' : 'Test Completed'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {result.passed 
                  ? 'You have successfully passed the test!' 
                  : 'Keep practicing to improve your score.'}
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Score</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {result.score}%
                  </p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Correct</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {result.correctAnswers}/{result.totalQuestions}
                  </p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatTime(result.timeSpent)}
                  </p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                  <p className={`text-2xl font-bold ${
                    result.passed ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.passed ? 'PASS' : 'FAIL'}
                  </p>
                </div>
              </div>

              <div className="flex space-x-4 justify-center">
                <button
                  onClick={() => navigate('/student-dashboard')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Back to Dashboard
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Retry Test
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!testStarted) {
    return (
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {test.title}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{test.description}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <p className="text-sm text-blue-600 dark:text-blue-400">Time Limit</p>
                  <p className="text-lg font-semibold">{test.timeLimit} minutes</p>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <p className="text-sm text-green-600 dark:text-green-400">Passing Score</p>
                  <p className="text-lg font-semibold">{test.passingScore}%</p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
                  <p className="text-sm text-orange-600 dark:text-orange-400">Questions</p>
                  <p className="text-lg font-semibold">{test.questions.length}</p>
                </div>
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                  <p className="text-sm text-purple-600 dark:text-purple-400">Question Type</p>
                  <p className="text-lg font-semibold">Multiple Choice</p>
                </div>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
                <p className="text-sm text-yellow-800 dark:text-yellow-300">
                  💡 <strong>Instructions:</strong> Read each question carefully and select the best answer. 
                  You cannot go back to previous questions once you move forward. 
                  The test will auto-submit when time runs out.
                </p>
              </div>

              <button
                onClick={startTest}
                className="px-8 py-4 bg-green-600 text-white rounded-lg text-lg hover:bg-green-700 transition-colors font-semibold"
              >
                Start Test
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = test.questions[currentQuestion];

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          {/* Test Header */}
          <div className="flex justify-between items-center mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{test.title}</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Question {currentQuestion + 1} of {test.questions.length}
              </p>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${
                timeLeft < 300 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'
              }`}>
                {formatTime(timeLeft)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Time remaining</div>
            </div>
          </div>

          {/* Question */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {currentQ.question}
            </h3>
            
            <div className="space-y-3">
              {currentQ.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(currentQuestion, index)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    answers[currentQuestion]?.selectedAnswer === index
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                >
                  <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            
            {currentQuestion === test.questions.length - 1 ? (
              <button
                onClick={submitTest}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Submit Test
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestion(prev => prev + 1)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next Question
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
              <span>Progress</span>
              <span>{Math.round(((currentQuestion + 1) / test.questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / test.questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyTest;