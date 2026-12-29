// src/pages/GoalsPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const GoalsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [countdown, setCountdown] = useState(5);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    // Automatically redirect after countdown
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          completeGoals();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Fetch recommendations based on user answers
    const fetchRecommendations = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const response = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${userId}/recommendations`);
        const data = await response.json();
        
        if (data.success) {
          setRecommendations(data.recommendations || []);
          console.log('✅ Recommendations fetched:', data.recommendations.length);
        }
      } catch (error) {
        console.error('❌ Error fetching recommendations:', error);
      }
    };

    fetchRecommendations();
  }, []);
  const completeGoals = async () => {
  try {
    const userId = localStorage.getItem('userId') || location.state?.userId;
    
    if (!userId) {
      console.error('❌ [GoalsPage] No user ID found');
      navigate('/learner/recommended-courses');
      return;
    }

    console.log('🎯 [GoalsPage] Completing goals for user:', userId);
    
    // 1. Update flow status in database
    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${userId}/update-flow`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          step: 'goals',
          status: true,
          completedAt: new Date().toISOString()
        })
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        console.log('✅ [GoalsPage] Goals saved to database:', data.flowStatus);
      } else {
        console.warn('⚠️ [GoalsPage] Database save warning:', data.message);
        // Fallback to localStorage
        localStorage.setItem(`user_${userId}_goals_completed`, 'true');
      }
    } catch (dbError) {
      console.warn('⚠️ [GoalsPage] Could not save to database:', dbError.message);
      localStorage.setItem(`user_${userId}_goals_completed`, 'true');
    }

    // 2. Always set localStorage as backup
    localStorage.setItem(`user_${userId}_goals_completed`, 'true');

    // 3. Redirect to recommended courses
    console.log('➡️ [GoalsPage] Redirecting to recommended courses');
    navigate('/learner/recommended-courses', {
      state: {
        userId: userId,
        goalsCompleted: true,
        redirectedFrom: 'goals'
      }
    });

  } catch (error) {
    console.error('❌ [GoalsPage] Error completing goals:', error);
    // Try to set localStorage and redirect anyway
    const userId = localStorage.getItem('userId');
    if (userId) {
      localStorage.setItem(`user_${userId}_goals_completed`, 'true');
    }
    navigate('/learner/recommended-courses');
  }
};

  const handleSkip = () => {
    completeGoals();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="w-24 h-24 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🎯</span>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Analyzing Your Profile...
          </h1>
          
          <p className="text-gray-600 dark:text-gray-300 mb-8 text-lg">
            Based on your answers, we're finding the perfect courses for you
          </p>

          {/* Countdown */}
          <div className="mb-8">
            <div className="text-5xl font-bold text-blue-600 dark:text-blue-400 mb-2">
              {countdown}
            </div>
            <p className="text-gray-500 dark:text-gray-400">
              Redirecting in {countdown} seconds...
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-8">
            <motion.div
              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: `${(5 - countdown) * 20}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Recommendations preview */}
          {recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mb-8"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                🎉 We found {recommendations.length} perfect courses for you!
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {recommendations.slice(0, 4).map((course, index) => (
                  <div key={index} className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {course.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {course.level} • {course.category}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Skip button */}
          <button
            onClick={handleSkip}
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
          >
            Skip and Go to Dashboard
          </button>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
            We'll personalize your learning experience based on your preferences
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default GoalsPage;

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// //src/pages/GoalsPage.jsx

// import { useEffect } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { motion } from 'framer-motion';

// export default function GoalsPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const answers = location.state?.answers || [];

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       navigate('/course', { state: { answers } });
//     }, 5000); // Faster redirect
//     return () => clearTimeout(timer);
//   }, []);

//   const words = ['Hello', 'Speak', 'Listen', 'Grammar', 'Vocabulary', 'Fluency'];

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-yellow-300 flex flex-col items-center justify-center relative overflow-hidden">
      
//       {/* Glowing background */}
//       <div className="absolute inset-0 bg-gradient-radial from-yellow-700 via-transparent to-black opacity-30 blur-2xl"></div>

//       {/* Main title with bounce and scale */}
//       <motion.div
//         initial={{ opacity: 0, scale: 0.5 }}
//         animate={{ opacity: 1, scale: 1 }}
//         transition={{ type: 'spring', stiffness: 180, damping: 12 }}
//         className="z-10 text-center"
//       >
//         <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 drop-shadow-lg">
//           Your English Journey Begins
//         </h1>
//         <p className="mt-4 text-lg text-yellow-200">Preparing the perfect learning path for you...</p>
//       </motion.div>

//       {/* Animated floating words */}
//       <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
//         {words.map((word, idx) => (
//           <motion.div
//             key={idx}
//             initial={{ opacity: 0, y: 80, rotate: -10, scale: 0.8 }}
//             animate={{ opacity: 0.4, y: -60, rotate: 10, scale: 1 }}
//             transition={{ delay: idx * 0.2, duration: 3, ease: 'easeOut' }}
//             className="absolute text-3xl font-semibold text-yellow-400 animate-pulse"
//             style={{
//               left: `${10 + idx * 15}%`,
//               top: `${20 + idx * 5}%`
//             }}
//           >
//             {word}
//           </motion.div>
//         ))}
//       </div>

//       {/* Redirect message with fade and slide-up */}
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 0.6, y: 0 }}
//         transition={{ delay: 4.5, duration: 1 }}
//         className="absolute bottom-10 text-sm text-yellow-500 z-10"
//       >
//         Redirecting to course recommendations...
//       </motion.div>
//     </div>
//   );
// }



