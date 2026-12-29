// src/pages/learner/BrowseCoursesPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const BrowseCoursesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    level: 'all',
    category: 'all',
    price: 'all',
    sortBy: 'popular'
  });
  
  // State for enrollment status tracking
  const [enrollmentStatus, setEnrollmentStatus] = useState({});

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [courses, filters, searchTerm]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/courses');
      const data = await response.json();
      
      if (data.success) {
        setCourses(data.courses || []);
        setFilteredCourses(data.courses || []);
        
        // Check enrollment status for each course if user is logged in
        if (user?.id) {
          checkAllEnrollmentStatus(data.courses, user.id);
        }
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check enrollment status for all courses
  const checkAllEnrollmentStatus = async (courses, userId) => {
    const statusMap = {};
    
    // Check each course
    for (const course of courses) {
      try {
        const response = await fetch(
          `https://englishapp-bf4s.onrender.com/api/enrollment/status/${course._id}/${userId}`
        );
        const data = await response.json();
        statusMap[course._id] = data.isEnrolled || false;
      } catch (error) {
        console.error(`Error checking enrollment for course ${course._id}:`, error);
        statusMap[course._id] = false;
      }
    }
    
    setEnrollmentStatus(statusMap);
  };

  // Check enrollment status for a single course
  const checkEnrollmentStatus = async (courseId) => {
    if (!user?.id) return false;
    
    try {
      const response = await fetch(
        `https://englishapp-bf4s.onrender.com/api/enrollment/status/${courseId}/${user.id}`
      );
      const data = await response.json();
      return data.isEnrolled || false;
    } catch (error) {
      console.error('Check enrollment error:', error);
      return false;
    }
  };

  // Handle enrollment
  const handleEnroll = async (course) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(
        `https://englishapp-bf4s.onrender.com/api/enrollment/${course._id}/enroll`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id })
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        // Update enrollment status
        setEnrollmentStatus(prev => ({
          ...prev,
          [course._id]: true
        }));
        
        alert('Successfully enrolled in the course!');
        navigate(`/learner/course/${course._id}`);
      } else {
        alert(data.message || 'Failed to enroll. Please try again.');
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      alert('Error enrolling in course. Please try again.');
    }
  };

  // CourseEnrollButton Component
  const CourseEnrollButton = ({ course }) => {
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
      const checkStatus = async () => {
        if (user?.id) {
          const enrolled = await checkEnrollmentStatus(course._id);
          setIsEnrolled(enrolled);
        } else {
          setIsEnrolled(false);
        }
        setIsChecking(false);
      };
      
      checkStatus();
    }, [course._id, user]);

    if (isChecking) {
      return (
        <div className="w-full flex items-center justify-center py-2">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }

    return (
      <div className="flex space-x-2 mt-2">
        {isEnrolled ? (
          <Link
  to="/learner/browse-courses"  // تغییر این خط
  className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
>
  Browse Courses
</Link>
          // <Link
          //   to={`/learner/course/${course._id}`}
          //   className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-center text-sm font-medium flex items-center justify-center"
          // >
          //   <span>🎓 Go to Course</span>
          // </Link>
          
        ) : course.isFree || course.price === 0 ? (
          <button
            onClick={() => handleEnroll(course)}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center"
          >
            <span>🎯 Enroll for Free</span>
          </button>
        ) : (
          <Link
            to={`/learner/payment/${course._id}`}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-medium flex items-center justify-center"
          >
            <span>💰 Enroll Now - ${course.price}</span>
          </Link>
        )}
        <Link
  to={`/learner/course/${course._id}`}  // تغییر این خط
  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-medium"
>
  {course.progress === 100 ? 'Review Course' : 'Continue'}
</Link>
        {/* View Details Button */}
        <Link
  to={`/learner/progress/${course._id}`}  // تغییر این خط
  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
>
  Details
</Link>
<Link
  to={`/learner/course/${course._id}`}  // تغییر داده شد
  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium flex items-center justify-center"
>
  <span>👁️ View Details</span>
</Link>
<Link
  to={`/learner/course/${course._id}`}  // تغییر داده شد
  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-center text-sm font-medium flex items-center justify-center"
>
  <span>🎓 Go to Course</span>
</Link>

        {/* <Link
          to={`/course/${course._id}`}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium flex items-center justify-center"
        >
          <span>👁️ View Details</span>
        </Link> */}
      </div>
    );
  };

  const filterCourses = () => {
    let filtered = [...courses];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (course.tags && course.tags.some(tag => 
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        ))
      );
    }

    // Level filter
    if (filters.level !== 'all') {
      filtered = filtered.filter(course => course.level === filters.level);
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(course => course.category === filters.category);
    }

    // Price filter
    if (filters.price === 'free') {
      filtered = filtered.filter(course => course.price === 0 || course.isFree);
    } else if (filters.price === 'paid') {
      filtered = filtered.filter(course => course.price > 0);
    }

    // Sort
    switch (filters.sortBy) {
      case 'popular':
        filtered.sort((a, b) => (b.studentsEnrolled || 0) - (a.studentsEnrolled || 0));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'price-low':
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-high':
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default:
        break;
    }

    setFilteredCourses(filtered);
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getCategories = () => {
    const categories = [...new Set(courses.map(course => course.category).filter(Boolean))];
    return ['all', ...categories];
  };

  const getLevels = () => {
    const levels = [...new Set(courses.map(course => course.level).filter(Boolean))];
    return ['all', ...levels];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">🔍 Browse Courses</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Discover {courses.length} English courses to improve your skills
            {user && ` • Welcome, ${user.name}!`}
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-sm">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search courses by title, description, or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 pl-12 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:text-white"
              />
              <div className="absolute left-4 top-3.5 text-gray-400">🔍</div>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Level Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Level
              </label>
              <select
                value={filters.level}
                onChange={(e) => setFilters({...filters, level: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {getLevels().map(level => (
                  <option key={level} value={level} className="capitalize">
                    {level === 'all' ? 'All Levels' : level}
                  </option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {getCategories().map(category => (
                  <option key={category} value={category} className="capitalize">
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Price
              </label>
              <select
                value={filters.price}
                onChange={(e) => setFilters({...filters, price: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">All Prices</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600 dark:text-gray-400">
            Showing {filteredCourses.length} of {courses.length} courses
            {user && ' • Click on a course to enroll'}
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setFilters({
                level: 'all',
                category: 'all',
                price: 'all',
                sortBy: 'popular'
              });
            }}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm"
          >
            Reset Filters
          </button>
        </div>

        {/* Courses Grid */}
        {filteredCourses.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No courses found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Try adjusting your search or filters
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilters({
                  level: 'all',
                  category: 'all',
                  price: 'all',
                  sortBy: 'popular'
                });
              }}
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div key={course._id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                {/* Course Image */}
                <div className="relative h-48 overflow-hidden">
                  {course.coverImage ? (
                    <img
                      src={`https://englishapp-bf4s.onrender.com${course.coverImage}`}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = '/images/default-course.jpg';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-white text-4xl">📚</span>
                    </div>
                  )}
                  
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLevelColor(course.level)}`}>
                      {course.level}
                    </span>
                    {course.isFree && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-semibold">
                        FREE
                      </span>
                    )}
                    {user && enrollmentStatus[course._id] && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full text-xs font-semibold">
                        ENROLLED
                      </span>
                    )}
                  </div>
                  
                  {/* Students Count */}
                  <div className="absolute bottom-3 right-3 bg-black/70 text-white px-3 py-1 rounded-full text-xs">
                    👥 {course.studentsEnrolled || 0} students
                  </div>
                </div>

                {/* Course Content */}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {course.title}
                  </h3>

                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {course.shortDescription || course.description}
                  </p>

                  {/* Instructor */}
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">
                        {course.instructor?.name?.charAt(0) || 'I'}
                      </span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {course.instructor?.name || 'Instructor'}
                    </span>
                  </div>

                  {/* Course Details */}
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center space-x-1">
                        <span>⭐</span>
                        <span>{course.rating || 'N/A'}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <span>📚</span>
                        <span>{course.totalLessons || 0} lessons</span>
                      </span>
                    </div>
                    <span className="font-semibold">
                      {course.isFree ? 'FREE' : `$${course.price}`}
                    </span>
                  </div>

                  {/* Enrollment Button Component */}
                  <CourseEnrollButton course={course} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Categories Section */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">📁 Popular Categories</h3>
          <div className="flex flex-wrap gap-3">
            {[
              { name: 'Grammar', icon: '📚', count: courses.filter(c => c.category === 'Grammar').length },
              { name: 'Speaking', icon: '🎤', count: courses.filter(c => c.category === 'Speaking').length },
              { name: 'Writing', icon: '✍️', count: courses.filter(c => c.category === 'Writing').length },
              { name: 'Vocabulary', icon: '📖', count: courses.filter(c => c.category === 'Vocabulary').length },
              { name: 'Business', icon: '💼', count: courses.filter(c => c.category === 'Business').length },
              { name: 'Test Prep', icon: '📝', count: courses.filter(c => c.category === 'Test Prep').length },
              { name: 'Conversation', icon: '💬', count: courses.filter(c => c.category === 'Conversation').length },
              { name: 'Pronunciation', icon: '🗣️', count: courses.filter(c => c.category === 'Pronunciation').length },
            ].map(category => (
              <button
                key={category.name}
                onClick={() => setFilters({...filters, category: category.name})}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <span>{category.icon}</span>
                <span className="font-medium text-gray-900 dark:text-white">{category.name}</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">({category.count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrowseCoursesPage;