// src/pages/learner/MyCoursesPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Add useNavigate here
import { useAuth } from '../../context/AuthContext';

const MyCoursesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate(); // Add this line
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState('all'); // all, ongoing, completed
  const [sortBy, setSortBy] = useState('recent');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);

  const fetchEnrolledCourses = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId');
      
      if (!userId) {
        navigate('/login'); // Now navigate is defined
        return;
      }

      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/enrollment/user/${userId}/courses`);
      const data = await response.json();
      
      if (data.success) {
        setCourses(data.courses || []);
      } else {
        // Fallback: Try to get enrolled courses from user endpoint
        const userResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/users/${userId}`);
        const userData = await userResponse.json();
        
        if (userData.success && userData.user.enrolledCourses) {
          // Get course details for each enrolled course
          const coursePromises = userData.user.enrolledCourses.map(async (enrollment) => {
            const courseRes = await fetch(`https://englishapp-bf4s.onrender.com/api/courses/${enrollment.courseId}`);
            const courseData = await courseRes.json();
            return {
              ...courseData.course,
              enrollmentId: enrollment._id,
              progress: enrollment.progress || 0,
              enrolledAt: enrollment.enrolledAt
            };
          });
          
          const coursesData = await Promise.all(coursePromises);
          setCourses(coursesData);
        }
      }
    } catch (error) {
      console.error('Error fetching enrolled courses:', error);
      alert('Error loading your courses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Rest of your component code remains the same...
  const filteredCourses = courses.filter(course => {
    if (filter === 'ongoing') return (course.progress || 0) < 100;
    if (filter === 'completed') return (course.progress || 0) === 100;
    return true;
  });

  const sortedCourses = [...filteredCourses].sort((a, b) => {
    switch (sortBy) {
      case 'progress':
        return (b.progress || 0) - (a.progress || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'recent':
      default:
        return new Date(b.lastAccessed || b.enrolledAt) - new Date(a.lastAccessed || a.enrolledAt);
    }
  });

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">📚 My Courses</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {courses.length} enrolled courses • {courses.filter(c => c.progress === 100).length} completed
          </p>
        </div>

        {/* Filters and Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex space-x-2">
              {['all', 'ongoing', 'completed'].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                    filter === filterType
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {filterType}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 dark:text-gray-400">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="recent">Recently Accessed</option>
                <option value="progress">Progress</option>
                <option value="title">Title</option>
              </select>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        {sortedCourses.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No courses found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {filter === 'all'
                ? "You haven't enrolled in any courses yet."
                : filter === 'ongoing'
                ? "You don't have any ongoing courses."
                : "You haven't completed any courses yet."}
            </p>
            <Link
              to="/browse-courses"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedCourses.map((course) => (
              <div key={course._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                {/* Course Image */}
                <div className="relative h-48 overflow-hidden">
                  {course.coverImage ? (
                    <img
                      src={`https://englishapp-bf4s.onrender.com${course.coverImage}`}
                      alt={course.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = '/images/default-course.jpg';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-white text-4xl">📚</span>
                    </div>
                  )}
                  
                  {/* Progress Badge */}
                  <div className="absolute top-3 right-3">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
                      course.progress === 100 
                        ? 'bg-green-500' 
                        : getProgressColor(course.progress)
                    }`}>
                      {course.progress === 100 ? '✅ Completed' : `${course.progress || 0}%`}
                    </div>
                  </div>
                </div>

                {/* Course Content */}
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h3>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {course.description}
                  </p>

                  {/* Course Details */}
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <div className="flex items-center space-x-2">
                      <span>👤 {course.instructor?.name || 'Instructor'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>📘 {course.level}</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                      <span>Progress</span>
                      <span>{course.progress || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(course.progress)}`}
                        style={{ width: `${course.progress || 0}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <Link
                      to={`/course/${course._id}`}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-medium"
                    >
                      {course.progress === 100 ? 'Review Course' : 'Continue'}
                    </Link>
                    <Link
                      to={`/progress/${course._id}`}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                    >
                      Details
                    </Link>
                  </div>

                  {/* Last Accessed */}
                  {course.lastAccessed && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-3">
                      Last accessed: {new Date(course.lastAccessed).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Statistics Section */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">📈 Your Learning Statistics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <p className="text-sm text-blue-600 dark:text-blue-400">Total Study Time</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.floor(courses.reduce((total, course) => total + (course.studyTime || 0), 0) / 60)}h
              </p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400">Average Progress</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {courses.length > 0 
                  ? Math.round(courses.reduce((total, course) => total + (course.progress || 0), 0) / courses.length)
                  : 0}%
              </p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <p className="text-sm text-purple-600 dark:text-purple-400">Words Learned</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {courses.reduce((total, course) => total + (course.vocabularyLearned || 0), 0)}
              </p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
              <p className="text-sm text-orange-600 dark:text-orange-400">Tests Taken</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {courses.reduce((total, course) => total + (course.testsTaken || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyCoursesPage;


