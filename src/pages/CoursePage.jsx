// src/pages/CoursePage.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaSearch, 
  FaFilter, 
  FaStar, 
  FaUserGraduate, 
  FaClock, 
  FaBookOpen, 
  FaChalkboardTeacher, 
  FaDollarSign, 
  FaGraduationCap, 
  FaArrowRight, 
  FaFire, 
  FaTrophy,
  FaEdit
} from 'react-icons/fa';

const CoursePage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [user, setUser] = useState(null);
  const [creatorStats, setCreatorStats] = useState({ courses: 0, students: 0 });

  useEffect(() => {
    // Get user from localStorage
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');
    if (userId) {
      setUser({ id: userId, role: userRole, name: userName });
    }
    fetchCourses();
  }, []);

  useEffect(() => {
    filterAndSortCourses();
  }, [courses, searchTerm, selectedLevel, selectedCategory, sortBy]);

  // Calculate creator stats whenever courses or user changes
  useEffect(() => {
    if (user?.role === 'creator' && courses.length > 0) {
      calculateCreatorStats();
    }
  }, [courses, user]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/courses');
      const data = await response.json();
      
      if (data.success) {
        setCourses(data.courses || []);
        setFilteredCourses(data.courses || []);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCreatorStats = () => {
    // Filter courses by current creator
    const creatorCourses = courses.filter(c => {
      const instructorId = c.instructor?._id || c.instructor?.id;
      return String(instructorId) === String(user.id);
    });

    // Calculate total students
    const totalStudents = creatorCourses.reduce((sum, course) => {
      // Check if course has enrolledCount or actual enrolled students array
      let studentCount = 0;
      
      if (course.enrolledCount) {
        studentCount = course.enrolledCount;
      } else if (course.enrolledStudents) {
        studentCount = course.enrolledStudents.length;
      } else if (course.students) {
        studentCount = course.students.length;
      }
      
      return sum + studentCount;
    }, 0);

    setCreatorStats({
      courses: creatorCourses.length,
      students: totalStudents
    });
  };

  const filterAndSortCourses = () => {
    let filtered = [...courses];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Level filter
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course.level === selectedLevel);
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }

    // Sorting
    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'price-low':
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-high':
        filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      default:
        break;
    }

    setFilteredCourses(filtered);
  };

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const levels = ['all', 'beginner', 'intermediate', 'advanced'];
  const categories = ['all', 'Grammar', 'Vocabulary', 'Speaking', 'Writing', 'Business', 'Test Prep'];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-full mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-80 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Browse All Courses
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Discover {courses.length} courses to enhance your English skills
            </p>
          </div>
          {user?.role === 'creator' && (
            <Link
              to="/create-course"
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FaBookOpen className="w-4 h-4" />
              <span>Create Course</span>
            </Link>
          )}
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
        {/* Search Input */}
        <div className="relative mb-4">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search courses by title, description, or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Level Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Level
            </label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              {levels.map(level => (
                <option key={level} value={level}>
                  {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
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
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          {/* Reset Button */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedLevel('all');
                setSelectedCategory('all');
                setSortBy('popular');
              }}
              className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600 dark:text-gray-400">
          Showing <span className="font-semibold text-blue-600 dark:text-blue-400">{filteredCourses.length}</span> of{' '}
          <span className="font-semibold">{courses.length}</span> courses
        </p>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No courses found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Try adjusting your search or filters
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedLevel('all');
              setSelectedCategory('all');
              setSortBy('popular');
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course._id}
              className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Course Image */}
              <div className="relative h-48 overflow-hidden">
                {course.coverImage ? (
                  <img
                    src={`https://englishapp-bf4s.onrender.com${course.coverImage}`}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x200?text=Course';
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <FaBookOpen className="text-white text-5xl" />
                  </div>
                )}
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLevelColor(course.level)}`}>
                    {course.level || 'All Levels'}
                  </span>
                  {course.isFree && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 rounded-full text-xs font-semibold">
                      FREE
                    </span>
                  )}
                </div>

                {/* Rating Badge */}
                {course.rating && (
                  <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded-lg text-sm flex items-center space-x-1">
                    <FaStar className="text-yellow-400 w-3 h-3" />
                    <span>{course.rating}</span>
                  </div>
                )}
              </div>

              {/* Course Content */}
              <div className="p-5">
                {/* Category */}
                {course.category && (
                  <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-2">
                    {course.category}
                  </div>
                )}

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {course.title}
                </h3>

                {/* Description */}
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                  {course.description || course.shortDescription}
                </p>

                {/* Instructor */}
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                    <FaChalkboardTeacher className="w-3 h-3 text-gray-600 dark:text-gray-400" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {course.instructor?.name || 'Unknown Instructor'}
                  </span>
                </div>

                {/* Course Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center space-x-1">
                      <FaUserGraduate className="w-3 h-3" />
                      <span>{course.enrolledCount || 0}</span>
                    </span>
                    {course.duration && (
                      <span className="flex items-center space-x-1">
                        <FaClock className="w-3 h-3" />
                        <span>{course.duration}</span>
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
                    {course.isFree ? 'FREE' : `$${course.price || 0}`}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Link
                    to={`/course/${course._id}`}
                    className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-medium flex items-center justify-center space-x-1"
                  >
                    <span>View Details</span>
                    <FaArrowRight className="w-3 h-3" />
                  </Link>
                  {user?.role === 'creator' && (course.instructor?._id === user.id || course.instructor?.id === user.id) && (
                    <Link
                      to={`/creator/edit-course/${course._id}`}
                      className="px-3 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm flex items-center"
                    >
                      <FaEdit className="w-3 h-3 mr-1" />
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Featured Categories Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center space-x-2">
          <FaFire className="text-orange-500" />
          <span>Popular Categories</span>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {categories.filter(c => c !== 'all').map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-center group"
            >
              <div className="text-2xl mb-1">
                {category === 'Grammar' && '📚'}
                {category === 'Vocabulary' && '📖'}
                {category === 'Speaking' && '🎤'}
                {category === 'Writing' && '✍️'}
                {category === 'Business' && '💼'}
                {category === 'Test Prep' && '📝'}
              </div>
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-600">
                {category}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Statistics Section for Creators - FIXED Total Students */}
      {user?.role === 'creator' && (
        <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
            <FaTrophy className="text-yellow-500" />
            <span>Your Creator Stats</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {creatorStats.courses}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Courses Created</div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {creatorStats.students}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Students</div>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center">
              <Link to="/instructor-dashboard" className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center space-x-1">
                <span>Go to Dashboard</span>
                <FaArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursePage;










