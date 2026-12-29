

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const RecommendedCoursesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    fetchRecommendedCourses();
  }, []);

  const fetchRecommendedCourses = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId') || user?.id;
      
      if (!userId) {
        navigate('/login');
        return;
      }

      console.log('📊 Fetching recommended courses for user:', userId);
      
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${userId}/recommendations`);
      const data = await response.json();
      
      if (data.success) {
        setRecommendedCourses(data.recommendations || []);
        setAnalysis(data.analysis || {});
        console.log(`✅ Found ${data.recommendations.length} recommended courses`);
      } else {
        console.error('❌ Failed to fetch recommendations');
      }
    } catch (error) {
      console.error('❌ Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToDashboard = () => {
    // ذخیره‌سازی وضعیت flow در localStorage
    const userId = localStorage.getItem('userId') || user?.id;
    localStorage.setItem(`user_${userId}_flow_completed`, 'true');
    
    // هدایت به داشبورد
    navigate('/learner/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Finding the perfect courses for you...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🎯</span>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Perfect Courses Just For You!
          </h1>
          
          {analysis && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 max-w-2xl mx-auto mb-8">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                📊 Your Profile Analysis
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.level && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Level</p>
                    <p className="font-medium text-blue-700 dark:text-blue-300 capitalize">{analysis.level}</p>
                  </div>
                )}
                {analysis.goal && (
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Goal</p>
                    <p className="font-medium text-green-700 dark:text-green-300 capitalize">{analysis.goal}</p>
                  </div>
                )}
                {analysis.interests && analysis.interests.length > 0 && (
                  <div className="col-span-2 bg-purple-50 dark:bg-purple-900/20 p-3 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Interests</p>
                    <p className="font-medium text-purple-700 dark:text-purple-300">
                      {analysis.interests.join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Based on your answers, we've selected {recommendedCourses.length} courses that match your goals and learning style
          </p>
        </motion.div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {recommendedCourses.map((course, index) => (
            <motion.div
              key={course._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300"
            >
              {/* Course Image */}
              <div className="h-48 bg-gradient-to-r from-blue-400 to-purple-500 relative">
                {course.coverImage ? (
                  <img
                    src={course.coverImage.startsWith('http') ? course.coverImage : `https://englishapp-bf4s.onrender.com${course.coverImage}`}
                    alt={course.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/images/default-course.jpg';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-4xl">📚</span>
                  </div>
                )}
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full capitalize">
                    {course.level}
                  </span>
                  <span className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded-full">
                    {course.category}
                  </span>
                  {course.isFree && (
                    <span className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full">
                      FREE
                    </span>
                  )}
                </div>
              </div>

              {/* Course Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
                  {course.title}
                </h3>
                
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                  {course.shortDescription || course.description}
                </p>
                
                {/* Instructor */}
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 dark:text-blue-400 text-sm font-bold">
                      {course.instructor?.name?.charAt(0) || 'I'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {course.instructor?.name || 'Instructor'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Instructor
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center space-x-2">
                    <span>👥 {course.studentsEnrolled || 0}</span>
                    <span>⭐ {course.rating || 'New'}</span>
                  </div>
                  <span>⏱️ {course.duration || 'Self-paced'}</span>
                </div>

                {/* Price and Button */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {course.isFree ? 'FREE' : `$${course.price}`}
                    </span>
                    {!course.isFree && (
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2 line-through">
                        ${(course.price * 1.2).toFixed(0)}
                      </span>
                    )}
                  </div>
                  
                  <Link
                    to={`/learner/course/${course._id}`}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium text-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {recommendedCourses.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-6">😕</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              No Recommended Courses Found
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
              We couldn't find courses matching your profile. Try browsing all courses or check back later.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button
                onClick={fetchRecommendedCourses}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Try Again
              </button>
              <button
                onClick={handleProceedToDashboard}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                Go to Dashboard
              </button>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        {recommendedCourses.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Ready to Start Learning?
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Explore these courses and begin your English learning journey. You can always come back to see more recommendations.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={handleProceedToDashboard}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all font-bold shadow-lg"
                >
                  🚀 Start Learning Journey
                </button>
                
                <Link
                  to="/learner/browse-courses"
                  className="px-6 py-3 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium"
                >
                  Browse All Courses
                </Link>
              </div>
              
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
                These recommendations will be saved and updated based on your progress
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RecommendedCoursesPage;