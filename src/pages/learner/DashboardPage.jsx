// src/pages//learner/DashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    enrolledCourses: 0,
    completedCourses: 0,
    totalStudyTime: 0,
    averageScore: 0,
    streak: 0
  });
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ongoing');

  useEffect(() => {
    fetchDashboardData();
  }, []);
// در useEffect قسمت fetchDashboardData را اصلاح کنید:

const fetchDashboardData = async () => {
  try {
    setLoading(true);
    const userId = localStorage.getItem('userId') || user?.id;
    
    if (!userId) {
      console.error('No user ID found');
      return;
    }

    // Fetch enrolled courses
    const enrolledRes = await fetch(`https://englishapp-bf4s.onrender.com/api/enrollment/user/${userId}/courses`);
    const enrolledData = await enrolledRes.json();
    
    // Fetch stats
    const statsRes = await fetch(`https://englishapp-bf4s.onrender.com/api/learners/${userId}/stats`);
    const statsData = await statsRes.json();
    
    // Fetch recommended courses
    const recommendedRes = await fetch(`https://englishapp-bf4s.onrender.com/api/learner-flow/${userId}/recommendations`);
    const recommendedData = await recommendedRes.json();
    
    if (enrolledData.success) {
      setEnrolledCourses(enrolledData.courses || []);
    }
    
    if (statsData.success) {
      setStats(statsData.stats);
    } else {
      // Fallback stats
      setStats({
        enrolledCourses: enrolledData.courses?.length || 0,
        completedCourses: enrolledData.courses?.filter(c => c.completed)?.length || 0,
        totalStudyTime: 0,
        averageScore: 0,
        streak: 0
      });
    }
    
    if (recommendedData.success) {
      setRecommendedCourses(recommendedData.recommendations || []);
    }
    
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
  } finally {
    setLoading(false);
  }
};


  const calculateProgress = (course) => {
    return course.progress || 0;
  };

  const formatStudyTime = (minutes) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name || 'Learner'}! 👋
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Continue your English learning journey
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Enrolled Courses</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.enrolledCourses}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-400">📚</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completedCourses}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <span className="text-green-600 dark:text-green-400">✅</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Study Time</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatStudyTime(stats.totalStudyTime)}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 dark:text-purple-400">⏱️</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Score</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.averageScore}%</p>
              </div>
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 dark:text-orange-400">📈</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Current Streak</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.streak} days</p>
              </div>
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <span className="text-red-600 dark:text-red-400">🔥</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - My Courses */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Courses</h2>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveTab('ongoing')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      activeTab === 'ongoing'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Ongoing
                  </button>
                  <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      activeTab === 'completed'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    Completed
                  </button>
                </div>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No courses enrolled yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Start your learning journey by enrolling in a course
                  </p>
                  <Link
                    to="/learner/browse-courses"
                    className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Browse Courses
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {enrolledCourses
                    .filter(course => 
                      activeTab === 'ongoing' 
                        ? (course.progress || 0) < 100
                        : (course.progress || 0) === 100
                    )
                    .map(course => (
                      <div key={course._id} className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start space-x-4">
                          {course.coverImage && (
                            <img
                              src={course.coverImage.startsWith('http') ? course.coverImage : `https://englishapp-bf4s.onrender.com${course.coverImage}`}
                              alt={course.title}
                              className="w-20 h-20 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src = '/images/default-course.jpg';
                              }}
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                              {course.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                              {course.description}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex-1 mr-4">
                                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                                  <span>Progress</span>
                                  <span>{calculateProgress(course)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                  <div
                                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${calculateProgress(course)}%` }}
                                  ></div>
                                </div>
                              </div>
                              
                              <Link
                                to={`/learner/course/${course._id}`}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                              >
                                {calculateProgress(course) === 100 ? 'Review' : 'Continue'}
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mt-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {[
                  { icon: '📝', text: 'Completed "Present Tenses" quiz with 85% score', time: '2 hours ago' },
                  { icon: '🎬', text: 'Watched "Business English Meetings" video', time: '1 day ago' },
                  { icon: '✍️', text: 'Submitted writing assignment for review', time: '2 days ago' },
                  { icon: '📖', text: 'Finished reading "Travel Vocabulary" lesson', time: '3 days ago' },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <span>{activity.icon}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 dark:text-white">{activity.text}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Recommended & Quick Actions */}
          <div className="space-y-6">
            {/* Recommended Courses */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recommended For You</h2>
              <div className="space-y-4">
                {recommendedCourses.slice(0, 3).map(course => (
                  <div key={course._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{course.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {course.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {course.level} • {course.duration}
                      </span>
                      <Link
                        to={`/learner/course/${course._id}`}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 text-sm font-medium"
                      >
                        View →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              {recommendedCourses.length > 3 && (
                <Link
                  to="/learner/browse-courses"
                  className="block text-center mt-4 text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium"
                >
                  See all recommendations
                </Link>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/learner/browse-courses"
                  className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-center"
                >
                  <div className="text-2xl mb-2">🔍</div>
                  <p className="font-medium text-blue-700 dark:text-blue-300">Browse Courses</p>
                </Link>
                
                <Link
                  to="/learner/progress"
                  className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors text-center"
                >
                  <div className="text-2xl mb-2">📊</div>
                  <p className="font-medium text-green-700 dark:text-green-300">View Progress</p>
                </Link>
                
                <Link
                  to="/learner/community"
                  className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors text-center"
                >
                  <div className="text-2xl mb-2">💬</div>
                  <p className="font-medium text-purple-700 dark:text-purple-300">Community</p>
                </Link>
                
                <Link
                  to="/tests"
                  className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors text-center"
                >
                  <div className="text-2xl mb-2">📝</div>
                  <p className="font-medium text-orange-700 dark:text-orange-300">Take a Test</p>
                </Link>
              </div>
            </div>

            {/* Study Goal */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6">
              <h3 className="text-lg font-bold mb-2">Today's Study Goal</h3>
              <p className="text-blue-100 mb-4">Complete 2 lessons to maintain your streak!</p>
              <div className="bg-white/20 rounded-full h-2 mb-2">
                <div className="bg-white h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
              <div className="flex justify-between text-sm">
                <span>1/2 lessons</span>
                <span>60%</span>
              </div>
              <button className="w-full mt-4 bg-white text-blue-600 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                Start Studying
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;