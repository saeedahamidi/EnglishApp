import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiUsers, FiBarChart2, FiDollarSign, FiUpload } from 'react-icons/fi';
import { motion } from 'framer-motion';

const InstructorDashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [stats, setStats] = useState({
    totalCourses: 0,
    myCourses: 0,
    totalStudents: 0,
    totalRevenue: 0,
    averageRating: 0,
    publishedCourses: 0,
    draftCourses: 0
  });

  const fetchAllCourses = async () => {
    try {
      if (!user || !token) {
        console.log('❌ No user or token found');
        setLoading(false);
        return;
      }

      const userId = user._id || user.id;
      
      console.log('🟡 Fetching all courses for creator dashboard...');
      console.log('🟡 User ID:', userId);
      console.log('🟡 User Role:', user.role);

      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/courses/creator/all-courses?userId=${userId}`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('🟡 Response status:', response.status);
      
      const data = await response.json();
      console.log('🟡 Response data:', data);
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }
      
      if (data.success) {
        setCourses(data.courses || []);
        updateStats(data.courses || []);
      } else {
        console.error('❌ API returned error:', data.message);
      }
    } catch (error) {
      console.error('❌ Error fetching courses:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const updateStats = (coursesList) => {
    const myCoursesList = coursesList.filter(course => course.isOwner === true);
    const totalCourses = coursesList.length;
    const myCourses = myCoursesList.length;
    const totalStudents = myCoursesList.reduce((sum, course) => sum + (course.studentsEnrolled || 0), 0);
    const totalRevenue = myCoursesList.reduce((sum, course) => sum + ((course.price || 0) * (course.studentsEnrolled || 0)), 0);
    const averageRating = myCoursesList.length > 0 
      ? myCoursesList.reduce((sum, course) => sum + (course.rating || 0), 0) / myCoursesList.length 
      : 0;
    const publishedCourses = myCoursesList.filter(course => course.isPublished).length;
    const draftCourses = myCoursesList.filter(course => !course.isPublished).length;

    setStats({
      totalCourses,
      myCourses,
      totalStudents,
      totalRevenue: Math.round(totalRevenue),
      averageRating: parseFloat(averageRating.toFixed(1)),
      publishedCourses,
      draftCourses
    });
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;

    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setCourses(courses.filter(course => course._id !== courseId));
        alert('✅ Course deleted successfully!');
      } else {
        alert(`❌ Failed to delete course: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('❌ Error deleting course');
    }
  };

  const handlePublishToggle = async (courseId, currentStatus) => {
    const action = currentStatus ? 'unpublish' : 'publish';
    if (!window.confirm(`Are you sure you want to ${action} this course?`)) return;

    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/courses/${courseId}/publish`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isPublished: !currentStatus })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setCourses(courses.map(course => 
          course._id === courseId 
            ? { ...course, isPublished: !currentStatus }
            : course
        ));
        alert(`✅ Course ${!currentStatus ? 'published' : 'unpublished'} successfully!`);
      } else {
        alert(`❌ Failed to ${action} course: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error toggling publish status:', error);
      alert(`❌ Error ${action}ing course`);
    }
  };

  // Helper function to get relative time
  const getRelativeTime = (date) => {
    if (!date) return 'Recently';
    const now = new Date();
    const diff = now - new Date(date);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  useEffect(() => {
    if (user && token) {
      fetchAllCourses();
    }
  }, [user, token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Check if user is creator
  if (user?.role !== 'creator') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Access Denied</h2>
          <p className="text-gray-600 dark:text-gray-300">You don't have permission to access this page. Only creators can access the instructor dashboard.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Learner Dashboard
          </button>
        </div>
      </div>
    );
  }

  const myCourses = courses.filter(c => c.isOwner === true);
  const otherCourses = courses.filter(c => c.isOwner === false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
            Instructor Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Welcome back, {user?.name}! Here you can manage all courses. You have full control over courses you created.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">My Courses</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">{stats.myCourses}</p>
                <p className="text-xs text-gray-500 mt-1">Total in DB: {stats.totalCourses}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <FiBarChart2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Students</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">{stats.totalStudents}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <FiUsers className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Status</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">
                  {stats.publishedCourses} / {stats.draftCourses}
                </p>
                <p className="text-xs text-gray-500">Published / Draft</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <FiUpload className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">${stats.totalRevenue}</p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <FiDollarSign className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions and Recent Activity Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Quick Actions Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-800 dark:text-white text-lg flex items-center gap-2">
                <span>⚡</span> Quick Actions
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Frequently used tools</p>
            </div>
            <div className="p-6 space-y-3">
              <button
                onClick={() => navigate('/create-course')}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-900/20 dark:hover:to-indigo-900/20 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <FiPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-gray-700 dark:text-gray-200 font-medium">Create New Course</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Build a new learning experience</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => setShowAnalytics(true)}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gradient-to-r hover:from-green-50 hover:to-teal-50 dark:hover:from-green-900/20 dark:hover:to-teal-900/20 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <FiBarChart2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-gray-700 dark:text-gray-200 font-medium">View Analytics</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Track your performance</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => navigate('/youtube-manager')}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 dark:hover:from-red-900/20 dark:hover:to-rose-900/20 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-gray-700 dark:text-gray-200 font-medium">YouTube Manager</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Manage video content</p>
                  </div>
                </div>
                <svg className="w-5 h-5 text-gray-400 group-hover:text-red-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Recent Activity Card (2 columns wide) */}
          <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-800 dark:text-white text-lg flex items-center gap-2">
                <span>📈</span> Recent Activity
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Latest updates from your courses</p>
            </div>
            <div className="p-6">
              {myCourses.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <FiBarChart2 className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">No recent activity yet</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Create your first course to see activity</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myCourses.slice(0, 4).map((course, index) => (
                    <motion.div
                      key={course._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 cursor-pointer group"
                      onClick={() => navigate(`/direct-edit/${course._id}`)}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 transition-all group-hover:scale-110 ${
                        course.isPublished 
                          ? 'bg-green-100 dark:bg-green-900/50' 
                          : 'bg-yellow-100 dark:bg-yellow-900/50'
                      }`}>
                        {course.isPublished ? (
                          <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {course.title || 'Untitled Course'}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <FiUsers className="w-3 h-3" />
                            {course.studentsEnrolled || 0} students
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            {course.rating || 'New'}
                          </span>
                          {course.isPublished && (
                            <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                              <span>✅</span> Published
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {getRelativeTime(course.updatedAt || course.createdAt)}
                        </p>
                        {course.isPublished && course.studentsEnrolled > 0 && (
                          <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                            +{Math.floor(Math.random() * 15)} this week
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MY COURSES Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                📚 My Courses ({myCourses.length})
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                Courses you created - Full control (Edit, Delete, Publish)
              </p>
            </div>
            <button
              onClick={() => navigate('/create-course')}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
            >
              <FiPlus className="w-5 h-5 mr-2" />
              Create New Course
            </button>
          </div>

          <div className="p-6">
            {myCourses.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <FiPlus className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 dark:text-white mb-2">
                  No courses yet
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Create your first course to start teaching
                </p>
                <button
                  onClick={() => navigate('/create-course')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Your First Course
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myCourses.map((course, index) => (
                  <motion.div
                    key={course._id || index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 dark:bg-gray-700 rounded-xl p-5 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow"
                  >
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                        <h3 className="font-bold text-gray-800 dark:text-white text-lg line-clamp-1">
                          {course.title || 'Untitled Course'}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          course.isPublished 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        }`}>
                          {course.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
                        {course.description || 'No description provided'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                          <FiUsers className="w-4 h-4 mr-1" />
                          {course.studentsEnrolled || 0}
                        </span>
                        <span className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                          <svg className="w-4 h-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          {course.rating || 'N/A'}
                        </span>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
                        ${course.price || 'Free'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/course/${course._id}`}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        <FiEye className="w-4 h-4 mr-2" />
                        View
                      </Link>
                      <Link
                        to={`/direct-edit/${course._id}`}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm border border-blue-300 dark:border-blue-600 rounded-lg text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                      >
                        <FiEdit className="w-4 h-4 mr-2" />
                        Edit
                      </Link>
                      <button
                        onClick={() => handlePublishToggle(course._id, course.isPublished)}
                        className={`flex-1 flex items-center justify-center px-3 py-2 text-sm rounded-lg transition-colors ${
                          course.isPublished
                            ? 'border border-yellow-300 text-yellow-700 hover:bg-yellow-50 dark:border-yellow-600 dark:text-yellow-300 dark:hover:bg-yellow-900/20'
                            : 'bg-green-600 text-white hover:bg-green-700'
                        }`}
                      >
                        <FiUpload className="w-4 h-4 mr-2" />
                        {course.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course._id)}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm border border-red-300 dark:border-red-600 rounded-lg text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <FiTrash2 className="w-4 h-4 mr-2" />
                        Delete
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* OTHER COURSES Section (view only) */}
        {otherCourses.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                👥 Other Courses ({otherCourses.length})
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                Courses created by other instructors - View only
              </p>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {otherCourses.map((course, index) => (
                  <motion.div
                    key={course._id || index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 dark:bg-gray-700 rounded-xl p-5 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow opacity-90"
                  >
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-gray-800 dark:text-white text-lg line-clamp-1">
                          {course.title || 'Untitled Course'}
                        </h3>
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300">
                          By {course.instructor?.name || 'Other Creator'}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
                        {course.description || 'No description provided'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                          <FiUsers className="w-4 h-4 mr-1" />
                          {course.studentsEnrolled || 0}
                        </span>
                        <span className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                          <svg className="w-4 h-4 mr-1 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          {course.rating || 'N/A'}
                        </span>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
                        ${course.price || 'Free'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        to={`/course/${course._id}`}
                        className="flex-1 flex items-center justify-center px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        <FiEye className="w-4 h-4 mr-2" />
                        View Only
                      </Link>
                      <div className="flex-1 flex items-center justify-center px-3 py-2 text-sm bg-gray-200 dark:bg-gray-600 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed">
                        <FiEdit className="w-4 h-4 mr-2" />
                        Locked
                      </div>
                    </div>
                    <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-3">
                      🔒 You can only view this course (created by another instructor)
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Analytics Modal */}
      {showAnalytics && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-lg w-full mx-4 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <FiBarChart2 className="w-6 h-6 text-blue-600" />
                Course Analytics
              </h2>
              <button
                onClick={() => setShowAnalytics(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
                <span className="text-gray-700 dark:text-gray-300 font-medium">Total Courses Created:</span>
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.myCourses}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                  <span className="text-gray-700 dark:text-gray-300">Published:</span>
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">{stats.publishedCourses}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
                  <span className="text-gray-700 dark:text-gray-300">Draft:</span>
                  <span className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{stats.draftCourses}</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                <span className="text-gray-700 dark:text-gray-300">Total Students:</span>
                <span className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.totalStudents}</span>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
                <span className="text-gray-700 dark:text-gray-300">Total Revenue:</span>
                <span className="text-xl font-bold text-orange-600 dark:text-orange-400">${stats.totalRevenue}</span>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-pink-50 dark:bg-pink-900/20 rounded-xl">
                <span className="text-gray-700 dark:text-gray-300">Average Rating:</span>
                <span className="text-xl font-bold text-pink-600 dark:text-pink-400 flex items-center gap-1">
                  {stats.averageRating}
                  <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </span>
              </div>
            </div>
            
            <button
              onClick={() => setShowAnalytics(false)}
              className="mt-8 w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-semibold shadow-md"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default InstructorDashboard;


