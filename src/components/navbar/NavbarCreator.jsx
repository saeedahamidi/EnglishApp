
// //src/components/navbar/NavbarCreator.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { FaSun, FaMoon, FaHome, FaInfoCircle, FaBook, FaTachometerAlt, FaPlusCircle, FaBookOpen, FaUserCircle, FaCog, FaSignOutAlt, FaChevronDown, FaBars, FaTimes, FaChalkboardTeacher, FaGraduationCap, FaUser, FaCogs, FaDoorOpen } from 'react-icons/fa';

const NavbarCreator = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  
  const userId = localStorage.getItem("userId");
  const userRole = localStorage.getItem("userRole");
  const userName = localStorage.getItem("userName") || 'User';
  const userEmail = localStorage.getItem("userEmail") || '';



    const handleLogout = () => {
    // Clear all localStorage items
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    
    // Close menus
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    
    // Navigate to FirstHomePage (root)
    navigate('/');
    
    // Force page reload to clear any remaining state
    window.location.reload();
  };
  const baseNavItems = [
    { 
      path: '/home', 
      label: 'Home', 
  
    },
    { 
      path: '/about', 
      label: 'About', 

    },
    { 
      path: '/courses', 
      label: 'Browse Courses', 

    },
  ];

  // Creator-specific navigation items
  const creatorNavItems = [
    { 
      path: '/instructor-dashboard', 
      label: 'Dashboard', 

    },
    { 
      path: '/create-course', 
      label: 'Create Course', 

    },
 
  ];

  // Learner-specific navigation items
  const learnerNavItems = [
    { 
      path: '/learner/dashboard', 
      label: 'Dashboard', 
      icon: <FaTachometerAlt className="w-4 h-4" /> 
    },
    { 
      path: '/learner/my-courses', 
      label: 'My Courses', 
      icon: <FaBookOpen className="w-4 h-4" /> 
    },
  ];

  // Common items for all logged-in users
  const commonNavItems = [
    { 
      path: '/enroll', 
      label: 'My Enrollments', 
   
    },
  ];

  // Combine navigation items based on user role
  let navItems = [...baseNavItems];
  
  if (userId) {
    if (userRole === 'creator') {
      navItems = [...navItems, ...creatorNavItems];
    } else if (userRole === 'learner') {
      navItems = [...navItems, ...learnerNavItems];
    }
    navItems = [...navItems, ...commonNavItems];
  }

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => navigate('/home')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="relative">
              <img 
                src="/logo/logo.png" 
                alt="Easy Learn Logo" 
                className="w-20 h-15 object-contain animate-spin duration-3000 ease-linear infinite group-hover:animate-pulse transition-all drop-shadow-lg"
                style={{ animationDuration: '8s' }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/80x60?text=Easy+Learn";
                }}
              />
              <div className="absolute inset-0 rounded-full border-2 border-blue-500/30 animate-ping duration-2000 infinite"></div>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Easy Learn
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Right Side - User Menu & Auth */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <FaSun className="w-5 h-5" /> : <FaMoon className="w-5 h-5" />}
            </button>

            {/* User Menu (only if logged in) */}
            {userId ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  aria-label="User menu"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {userName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden md:flex flex-col items-start">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {userName}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {userRole === 'creator' ? 'Creator' : 'Learner'}
                    </span>
                  </div>
                  <FaChevronDown className={`w-3 h-3 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                      {/* User Info */}
                      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-800">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                            {userName?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white truncate">{userName}</p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{userEmail}</p>
                            <div className="flex items-center space-x-1 mt-1">
                              {userRole === 'creator' ? (
                                <FaChalkboardTeacher className="w-3 h-3 text-blue-500" />
                              ) : (
                                <FaGraduationCap className="w-3 h-3 text-green-500" />
                              )}
                              <span className="text-xs font-medium px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                                {userRole === 'creator' ? 'Creator' : 'Learner'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Menu Items */}
                      <div className="py-2">
                        <Link
                          to="/profile"
                          className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          <FaUserCircle className="w-4 h-4 text-gray-500" />
                          <span>Profile</span>
                        </Link>
                        
                        <Link
                          to="/settings"
                          className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setIsMobileMenuOpen(false);
                          }}
                        >
                          <FaCog className="w-4 h-4 text-gray-500" />
                          <span>Settings</span>
                        </Link>

                        {/* Role-specific links */}
                        {userRole === 'creator' ? (
                          <>
                            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                            <Link
                              to="/instructor-dashboard"
                              className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              onClick={() => {
                                setIsUserMenuOpen(false);
                                setIsMobileMenuOpen(false);
                              }}
                            >
                              <FaTachometerAlt className="w-4 h-4 text-blue-500" />
                              <span>Instructor Dashboard</span>
                            </Link>
                            <Link
                              to="/create-course"
                              className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              onClick={() => {
                                setIsUserMenuOpen(false);
                                setIsMobileMenuOpen(false);
                              }}
                            >
                              <FaPlusCircle className="w-4 h-4 text-green-500" />
                              <span>Create Course</span>
                            </Link>
                          </>
                        ) : (
                          <>
                            {/* <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                            <Link
                              to="/learner/dashboard"
                              className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              onClick={() => {
                                setIsUserMenuOpen(false);
                                setIsMobileMenuOpen(false);
                              }}
                            >
                              <FaTachometerAlt className="w-4 h-4 text-blue-500" />
                              <span>Learner Dashboard</span>
                            </Link> */}
                          </>
                        )}

                        <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                        
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <FaSignOutAlt className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
                           // Show nothing when logged out
              <div className="flex items-center space-x-2">
                {/* You can add login/signup buttons here if needed */}
              </div>

            )
            }

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <FaTimes className="w-6 h-6" />
              ) : (
                <FaBars className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 py-2">
            <div className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}

              {/* Mobile Theme Toggle */}
              <div className="px-3 py-3">
                <button
                  onClick={toggleTheme}
                  className="flex items-center space-x-3 w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {isDark ? (
                    <>
                      <FaSun className="w-5 h-5" />
                      <span>Switch to Light Mode</span>
                    </>
                  ) : (
                    <>
                      <FaMoon className="w-5 h-5" />
                      <span>Switch to Dark Mode</span>
                    </>
                  )}
                </button>
              </div>

              {/* Mobile Auth Buttons */}
              {!userId && (
                <>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-2 pt-2 px-3">
                 
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavbarCreator;




