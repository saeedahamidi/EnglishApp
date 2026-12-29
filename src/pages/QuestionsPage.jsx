import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from '../context/AuthContext';
import "./TailwindStyle/Questions.tailwind.css";

const QuestionsPage = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth(); // ✅ اضافه کردن این خط - دریافت user از AuthContext
  
  const userId = localStorage.getItem("userId");

  const questions = [
    {
      id: 1,
      question: "What best describes your current situation?",
      options: [
        "I'm a student",
        "I'm working professionally", 
        "I'm preparing for exams",
        "I'm learning for travel or fun"
      ]
    },
    {
      id: 2,
      question: "What is your current English level?",
      options: [
        "Beginner",
        "Intermediate",
        "Advanced",
        "Not sure"
      ]
    },
    {
      id: 3,
      question: "Why do you want to learn English?",
      options: [
        "For school or university",
        "For career advancement", 
        "For travel or relocation",
        "Just for fun"
      ]
    },
    {
      id: 4,
      question: "What kind of content do you prefer?",
      options: [
        "Short videos",
        "Interactive quizzes",
        "Reading and writing exercises",
        "Speaking practice"
      ]
    }
  ];

  // محاسبه پیشرفت
  const progress = ((answers.length) / questions.length) * 100;

  // تایمر
  useEffect(() => {
    if (timeLeft === 0) {
      handleTimeUp();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, currentQuestionIndex]);

  // ریست تایمر وقتی سوال عوض می‌شود
  useEffect(() => {
    setTimeLeft(60);
    setSelectedAnswer("");
  }, [currentQuestionIndex]);

  const handleTimeUp = () => {
    if (!selectedAnswer) {
      alert("⏰ Time's up! Please select an answer to continue.");
      return;
    }
  };

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
    
    setTimeout(() => {
      handleNext(answer);
    }, 400);
  };

  const handleNext = (answer = null) => {
    const finalAnswer = answer || selectedAnswer;
    
    if (!finalAnswer) {
      alert("Please select an answer to continue.");
      return;
    }

    const currentAnswer = {
      questionId: questions[currentQuestionIndex].id,
      question: questions[currentQuestionIndex].question,
      answer: finalAnswer,
      timestamp: new Date().toISOString()
    };

    const updatedAnswers = [...answers, currentAnswer];
    setAnswers(updatedAnswers);

    if (currentQuestionIndex === questions.length - 1) {
      submitAnswers(updatedAnswers);
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex === 0) {
      navigate("/login");
    } else {
      setCurrentQuestionIndex(prev => prev - 1);
      const updatedAnswers = answers.slice(0, -1);
      setAnswers(updatedAnswers);
      setSelectedAnswer(updatedAnswers[currentQuestionIndex - 1]?.answer || "");
    }
  };

  // ✅ تابع submitAnswers اصلاح شده
  const submitAnswers = async (userAnswers) => {
    setIsSubmitting(true);
    try {
      // استفاده از userId از localStorage یا user از context
      const currentUserId = localStorage.getItem('userId') || user?.id;
      const answerValues = userAnswers.map(item => item.answer);

      console.log('📤 [QuestionsPage] Saving answers for user:', currentUserId);

      if (!currentUserId) {
        throw new Error('User ID not found. Please log in again.');
      }

      // 1. Save answers to database
      const answersResponse = await fetch("https://englishapp-bf4s.onrender.com/api/answers", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ 
          userId: currentUserId, 
          answers: answerValues,
          questionType: "placement"
        })
      });

      const answersData = await answersResponse.json();

      if (!answersResponse.ok || !answersData.success) {
        throw new Error(answersData.message || 'Failed to save answers');
      }

      console.log('✅ [QuestionsPage] Answers saved:', answersData.answerId);

      // 2. Update flow status in database
      const flowResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${currentUserId}/update-flow`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ 
          step: 'questions',
          status: true,
          answers: answerValues
        })
      });

      const flowData = await flowResponse.json();
      
      if (!flowResponse.ok || !flowData.success) {
        console.warn('⚠️ [QuestionsPage] Flow status update failed:', flowData.message);
        localStorage.setItem(`user_${currentUserId}_questions_completed`, 'true');
      } else {
        console.log('✅ [QuestionsPage] Flow status updated:', flowData.flowStatus);
      }

      // 3. Also set in localStorage for backup
      localStorage.setItem(`user_${currentUserId}_questions_completed`, 'true');

      // 4. Redirect to goals page
      console.log('➡️ [QuestionsPage] Redirecting to goals page');
      navigate("/learner/goals", { 
        state: { 
          answers: userAnswers,
          analysis: answersData.analysis || {},
          userId: currentUserId,
          answersSaved: true
        } 
      });

    } catch (error) {
      console.error("❌ [QuestionsPage] Error:", error);
      const currentUserId = localStorage.getItem('userId') || user?.id;
      if (currentUserId) {
        localStorage.setItem(`user_${currentUserId}_questions_completed`, 'true');
        navigate("/learner/goals", { 
          state: { 
            error: error.message,
            userId: currentUserId
          } 
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTimerColor = () => {
    if (timeLeft > 30) return "#3B82F6";
    if (timeLeft > 15) return "#F59E0B";
    return "#EF4444";
  };

  const getTimerClass = () => {
    if (timeLeft > 30) return "";
    if (timeLeft > 15) return "warning";
    return "critical";
  };

  return (
    <div className={`questions-container ${isDark ? 'dark' : 'light'}`}>
      <div className="questions-header">
        <button 
          onClick={handleBack}
          className="back-button"
        >
          <svg className="back-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {currentQuestionIndex === 0 ? "Back to Login" : "Previous Question"}
        </button>
        
        <div className="question-counter">
          Question {currentQuestionIndex + 1} of {questions.length}
        </div>
      </div>

      {progress > 0 && (
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="progress-text">{Math.round(progress)}% Complete</span>
        </div>
      )}

      <div className="timer-container">
        <div className="circular-timer">
          <svg className="timer-svg" viewBox="0 0 100 100">
            <circle 
              className="timer-bg"
              cx="50" 
              cy="50" 
              r="45" 
            />
            <circle 
              className={`timer-progress ${getTimerClass()}`}
              cx="50" 
              cy="50" 
              r="45"
              strokeDasharray={283}
              strokeDashoffset={283 - (283 * timeLeft) / 60}
              style={{ stroke: getTimerColor() }}
            />
          </svg>
          <div className="timer-text">{timeLeft}s</div>
        </div>
      </div>

      {timeLeft <= 10 && !selectedAnswer && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="time-warning"
        >
          ⏰ Time is running out! Please select an answer quickly.
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5 }}
          className="question-card"
        >
          <motion.h2 
            className="question-title"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {questions[currentQuestionIndex].question}
          </motion.h2>

          <div className="options-container">
            {questions[currentQuestionIndex].options.map((option, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswerSelect(option)}
                className={`option-button ${
                  selectedAnswer === option ? 'selected' : ''
                }`}
              >
                <span className="option-text">{option}</span>
                {selectedAnswer === option && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="selected-indicator"
                  >
                    ✓
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>

          {isSubmitting && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="submitting-message"
            >
              <div className="loading-spinner-small"></div>
              Analyzing your answers and finding the best courses for you...
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default QuestionsPage;
// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import { useTheme } from "../context/ThemeContext";
// import "./TailwindStyle/Questions.tailwind.css";

// const QuestionsPage =()=> {
//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//   const [selectedAnswer, setSelectedAnswer] = useState("");
//   const [answers, setAnswers] = useState([]);
//   const [timeLeft, setTimeLeft] = useState(60);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const { isDark } = useTheme();
//   const navigate = useNavigate();
//   const userId = localStorage.getItem("userId");

//   const questions = [
//     {
//       id: 1,
//       question: "What best describes your current situation?",
//       options: [
//         "I'm a student",
//         "I'm working professionally", 
//         "I'm preparing for exams",
//         "I'm learning for travel or fun"
//       ]
//     },
//     {
//       id: 2,
//       question: "What is your current English level?",
//       options: [
//         "Beginner",
//         "Intermediate",
//         "Advanced",
//         "Not sure"
//       ]
//     },
//     {
//       id: 3,
//       question: "Why do you want to learn English?",
//       options: [
//         "For school or university",
//         "For career advancement", 
//         "For travel or relocation",
//         "Just for fun"
//       ]
//     },
//     {
//       id: 4,
//       question: "What kind of content do you prefer?",
//       options: [
//         "Short videos",
//         "Interactive quizzes",
//         "Reading and writing exercises",
//         "Speaking practice"
//       ]
//     }
//   ];

//   // محاسبه پیشرفت
//   const progress = ((answers.length) / questions.length) * 100;

//   // تایمر
//   useEffect(() => {
//     if (timeLeft === 0) {
//       handleTimeUp();
//       return;
//     }

//     const timer = setTimeout(() => {
//       setTimeLeft(timeLeft - 1);
//     }, 1000);

//     return () => clearTimeout(timer);
//   }, [timeLeft, currentQuestionIndex]);

//   // ریست تایمر وقتی سوال عوض می‌شود
//   useEffect(() => {
//     setTimeLeft(60);
//     setSelectedAnswer("");
//   }, [currentQuestionIndex]);

//   const handleTimeUp = () => {
//     if (!selectedAnswer) {
//       // نمایش هشدار و اجبار به انتخاب پاسخ
//       alert("⏰ Time's up! Please select an answer to continue.");
//       return; // نمی‌گذارد ادامه دهد تا پاسخ انتخاب کند
//     }
//   };

//   const handleAnswerSelect = (answer) => {
//     setSelectedAnswer(answer);
    
//     // پس از 400 میلی‌ثانیه به سوال بعدی برود
//     setTimeout(() => {
//       handleNext(answer);
//     }, 400);
//   };

//   const handleNext = (answer = null) => {
//     const finalAnswer = answer || selectedAnswer;
    
//     if (!finalAnswer) {
//       alert("Please select an answer to continue.");
//       return;
//     }

//     const currentAnswer = {
//       questionId: questions[currentQuestionIndex].id,
//       question: questions[currentQuestionIndex].question,
//       answer: finalAnswer,
//       timestamp: new Date().toISOString()
//     };

//     const updatedAnswers = [...answers, currentAnswer];
//     setAnswers(updatedAnswers);

//     // اگر آخرین سوال است
//     if (currentQuestionIndex === questions.length - 1) {
//       submitAnswers(updatedAnswers);
//     } else {
//       // رفتن به سوال بعدی
//       setCurrentQuestionIndex(prev => prev + 1);
//     }
//   };

//   const handleBack = () => {
//     if (currentQuestionIndex === 0) {
//       // اگر در سوال اول هستیم، به صفحه لاگین برگردیم
//       navigate("/login");
//     } else {
//       // برگشت به سوال قبلی
//       setCurrentQuestionIndex(prev => prev - 1);
      
//       // حذف پاسخ سوال فعلی از آرایه
//       const updatedAnswers = answers.slice(0, -1);
//       setAnswers(updatedAnswers);
      
//       // تنظیم پاسخ انتخابی به پاسخ قبلی
//       setSelectedAnswer(updatedAnswers[currentQuestionIndex - 1]?.answer || "");
//     }
//   };
// // در QuestionsPage.jsx، تابع submitAnswers را اینگونه اصلاح کنید:
// const submitAnswers = async (userAnswers) => {
//   setIsSubmitting(true);
//   try {
//     const userId = localStorage.getItem('userId') || user?.id;
//     const answerValues = userAnswers.map(item => item.answer);

//     console.log('📤 [QuestionsPage] Saving answers for user:', userId);

//     if (!userId) {
//       throw new Error('User ID not found. Please log in again.');
//     }

//     // 1. Save answers to database
//     const answersResponse = await fetch("https://englishapp-bf4s.onrender.com/api/answers", {
//       method: "POST",
//       headers: { 
//         "Content-Type": "application/json",
//         "Accept": "application/json"
//       },
//       body: JSON.stringify({ 
//         userId: userId, 
//         answers: answerValues,
//         questionType: "placement"
//       })
//     });

//     const answersData = await answersResponse.json();

//     if (!answersResponse.ok || !answersData.success) {
//       throw new Error(answersData.message || 'Failed to save answers');
//     }

//     console.log('✅ [QuestionsPage] Answers saved:', answersData.answerId);

//     // 2. Update flow status in database
//     const flowResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${userId}/update-flow`, {
//       method: "POST",
//       headers: { 
//         "Content-Type": "application/json",
//         "Accept": "application/json"
//       },
//       body: JSON.stringify({ 
//         step: 'questions',
//         status: true,
//         answers: answerValues
//       })
//     });

//     const flowData = await flowResponse.json();
    
//     if (!flowResponse.ok || !flowData.success) {
//       console.warn('⚠️ [QuestionsPage] Flow status update failed:', flowData.message);
//       // Fallback to localStorage
//       localStorage.setItem(`user_${userId}_questions_completed`, 'true');
//     } else {
//       console.log('✅ [QuestionsPage] Flow status updated:', flowData.flowStatus);
//     }

//     // 3. Also set in localStorage for backup
//     localStorage.setItem(`user_${userId}_questions_completed`, 'true');

//     // 4. Redirect to goals page
//     console.log('➡️ [QuestionsPage] Redirecting to goals page');
//     navigate("/learner/goals", { 
//       state: { 
//         answers: userAnswers,
//         analysis: answersData.analysis || {},
//         userId: userId,
//         answersSaved: true
//       } 
//     });

//   } catch (error) {
//     console.error("❌ [QuestionsPage] Error:", error);
//     // Even on error, try to go to goals page
//     const userId = localStorage.getItem('userId') || user?.id;
//     if (userId) {
//       // Set localStorage as fallback
//       localStorage.setItem(`user_${userId}_questions_completed`, 'true');
//       navigate("/learner/goals", { 
//         state: { 
//           error: error.message,
//           userId: userId
//         } 
//       });
//     }
//   } finally {
//     setIsSubmitting(false);
//   }
// };
// // const submitAnswers = async (userAnswers) => {
// //   setIsSubmitting(true);
// //   try {
// //     const userId = localStorage.getItem('userId');
// //     const answerValues = userAnswers.map(item => item.answer);

// //     console.log('📤 [QuestionsPage] Saving answers for user:', userId);

// //     if (!userId) {
// //       throw new Error('User ID not found. Please log in again.');
// //     }

// //     // 1. Save to UserAnswers collection
// //     const answersResponse = await fetch("https://englishapp-bf4s.onrender.com/api/answers", {
// //       method: "POST",
// //       headers: { 
// //         "Content-Type": "application/json",
// //         "Accept": "application/json"
// //       },
// //       body: JSON.stringify({ 
// //         userId: userId, 
// //         answers: answerValues,
// //         questionType: "placement"
// //       })
// //     });

// //     const answersData = await answersResponse.json();

// //     if (!answersResponse.ok || !answersData.success) {
// //       throw new Error(answersData.message || 'Failed to save answers');
// //     }

// //     console.log('✅ [QuestionsPage] Answers saved:', answersData.answerId);

// //     // 2. Try to update flow status
// //     try {
// //       const flowResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/flow-status/${userId}/complete-questions`, {
// //         method: "POST",
// //         headers: { 
// //           "Content-Type": "application/json",
// //           "Accept": "application/json"
// //         },
// //         body: JSON.stringify({ 
// //           answers: answerValues,
// //           analysis: answersData.analysis || {}
// //         })
// //       });

// //       const flowData = await flowResponse.json();
      
// //       if (!flowResponse.ok || !flowData.success) {
// //         console.warn('⚠️ [QuestionsPage] Flow status update failed:', flowData.message);
// //         // Continue anyway - we'll handle this in goals page
// //       } else {
// //         console.log('✅ [QuestionsPage] Flow status updated:', flowData.flowStatus);
// //       }
// //     } catch (flowError) {
// //       console.warn('⚠️ [QuestionsPage] Flow API error, continuing:', flowError.message);
// //       // Continue to goals page anyway
// //     }

// //     // 3. Direct to goals page
// //     console.log('➡️ [QuestionsPage] Redirecting to goals page');
// //     navigate("/learner/goals", { 
// //       state: { 
// //         answers: userAnswers,
// //         analysis: answersData.analysis || {},
// //         userId: userId,
// //         answersSaved: true
// //       } 
// //     });

// //   } catch (error) {
// //     console.error("❌ [QuestionsPage] Error:", error);
// //     alert(`Error: ${error.message}. Please try again or contact support.`);
// //     // Even on error, go to goals page
// //     const userId = localStorage.getItem('userId');
// //     if (userId) {
// //       navigate("/learner/goals", { 
// //         state: { 
// //           error: error.message,
// //           userId: userId
// //         } 
// //       });
// //     }
// //   } finally {
// //     setIsSubmitting(false);
// //   }
// // };
// //%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

//   // const submitAnswers = async (userAnswers) => {
//   //   setIsSubmitting(true);
//   //   try {
//   //     console.log("📤 Submitting answers to server:", userAnswers);

//   //     // استخراج فقط مقادیر پاسخ برای بک‌اند
//   //     const answerValues = userAnswers.map(item => item.answer);

//   //     const response = await fetch("https://englishapp-bf4s.onrender.com/api/answers", {
//   //       method: "POST",
//   //       headers: { 
//   //         "Content-Type": "application/json"
//   //       },
//   //       body: JSON.stringify({ 
//   //         userId: userId, 
//   //         answers: answerValues,
//   //         questionType: "placement",
//   //         submittedAt: new Date().toISOString()
//   //       })
//   //     });

//   //     const data = await response.json();

//   //     if (!response.ok) {
//   //       throw new Error(data.message || 'Submission failed');
//   //     }

//   //     console.log("✅ Answers saved successfully in database");
      
//   //     // هدایت به صفحه کورس‌های پیشنهادی
//   //     navigate("/goals", { 
//   //       state: { 
//   //         answers: userAnswers,
//   //         analysis: data.analysis,
//   //         recommendedCourses: data.recommendedCourses
//   //       } 
//   //     });

//   //   } catch (error) {
//   //     console.error("❌ Error submitting answers:", error);
//   //     // فال‌بک - هدایت با داده‌های محلی
//   //     navigate("/goals", { 
//   //       state: { 
//   //         answers: userAnswers,
//   //         error: "Failed to save to database, but you can still see recommendations"
//   //       } 
//   //     });
//   //   } finally {
//   //     setIsSubmitting(false);
//   //   }
//   // };

//   // دریافت رنگ تایمر بر اساس زمان باقی‌مانده
//   const getTimerColor = () => {
//     if (timeLeft > 30) return "#3B82F6"; // آبی
//     if (timeLeft > 15) return "#F59E0B"; // نارنجی
//     return "#EF4444"; // قرمز
//   };

//   // دریافت کلاس تایمر بر اساس زمان باقی‌مانده
//   const getTimerClass = () => {
//     if (timeLeft > 30) return "";
//     if (timeLeft > 15) return "warning";
//     return "critical";
//   };

//   return (
//     <div className={`questions-container ${isDark ? 'dark' : 'light'}`}>
//       {/* هدر با دکمه برگشت */}
//       <div className="questions-header">
//         <button 
//           onClick={handleBack}
//           className="back-button"
//         >
//           <svg className="back-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
//           </svg>
//           {currentQuestionIndex === 0 ? "Back to Login" : "Previous Question"}
//         </button>
        
//         <div className="question-counter">
//           Question {currentQuestionIndex + 1} of {questions.length}
//         </div>
//       </div>

//       {/* نوار پیشرفت - فقط زمانی نمایش داده شود که پیشرفت داشته باشیم */}
//       {progress > 0 && (
//         <div className="progress-container">
//           <div className="progress-bar">
//             <div 
//               className="progress-fill" 
//               style={{ width: `${progress}%` }}
//             ></div>
//           </div>
//           <span className="progress-text">{Math.round(progress)}% Complete</span>
//         </div>
//       )}

//       {/* تایمر دایره‌ای */}
//       <div className="timer-container">
//         <div className="circular-timer">
//           <svg className="timer-svg" viewBox="0 0 100 100">
//             <circle 
//               className="timer-bg"
//               cx="50" 
//               cy="50" 
//               r="45" 
//             />
//             <circle 
//               className={`timer-progress ${getTimerClass()}`}
//               cx="50" 
//               cy="50" 
//               r="45"
//               strokeDasharray={283}
//               strokeDashoffset={283 - (283 * timeLeft) / 60}
//               style={{ stroke: getTimerColor() }}
//             />
//           </svg>
//           <div className="timer-text">{timeLeft}s</div>
//         </div>
//       </div>

//       {/* هشدار زمانی که زمان کم است */}
//       {timeLeft <= 10 && !selectedAnswer && (
//         <motion.div 
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="time-warning"
//         >
//           ⏰ Time is running out! Please select an answer quickly.
//         </motion.div>
//       )}

//       {/* سوال و گزینه‌ها */}
//       <AnimatePresence mode="wait">
//         <motion.div
//           key={currentQuestionIndex}
//           initial={{ opacity: 0, x: 50 }}
//           animate={{ opacity: 1, x: 0 }}
//           exit={{ opacity: 0, x: -50 }}
//           transition={{ duration: 0.5 }}
//           className="question-card"
//         >
//           <motion.h2 
//             className="question-title"
//             initial={{ scale: 0.9 }}
//             animate={{ scale: 1 }}
//             transition={{ duration: 0.3 }}
//           >
//             {questions[currentQuestionIndex].question}
//           </motion.h2>

//           <div className="options-container">
//             {questions[currentQuestionIndex].options.map((option, index) => (
//               <motion.button
//                 key={index}
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.3, delay: index * 0.1 }}
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={() => handleAnswerSelect(option)}
//                 className={`option-button ${
//                   selectedAnswer === option ? 'selected' : ''
//                 }`}
//               >
//                 <span className="option-text">{option}</span>
//                 {selectedAnswer === option && (
//                   <motion.div
//                     initial={{ scale: 0 }}
//                     animate={{ scale: 1 }}
//                     className="selected-indicator"
//                   >
//                     ✓
//                   </motion.div>
//                 )}
//               </motion.button>
//             ))}
//           </div>

//           {/* نمایش در حال ارسال */}
//           {isSubmitting && (
//             <motion.div 
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               className="submitting-message"
//             >
//               <div className="loading-spinner-small"></div>
//               Analyzing your answers and finding the best courses for you...
//             </motion.div>
//           )}
//         </motion.div>
//       </AnimatePresence>
//     </div>
//   );
// }
// export default QuestionsPage