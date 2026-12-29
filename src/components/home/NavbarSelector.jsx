// src/components/home/NavbarSelector.jsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import NavbarCreator from '../navbar/NavbarCreator';
import NavbarLearner from '../navbar/NavbarLearner';

const NavbarSelector = () => {
  const location = useLocation();
  const userId = localStorage.getItem("userId");
  const userRole = localStorage.getItem("userRole");

  // اگر کاربر در صفحه home لاگین کرده باشد
  if (userId && location.pathname === '/home') {
    return userRole === 'creator' ? <NavbarCreator /> : <NavbarLearner />;
  }

  // اگر کاربر لاگین نکرده باشد یا در صفحات دیگر باشد
  if (!userId && location.pathname === '/home') {
    return <GuestNavbar />;
  }

  // برای صفحات دیگر، Navbar مربوطه
  if (userId) {
    return userRole === 'creator' ? <NavbarCreator /> : <NavbarLearner />;
  }

  return <GuestNavbar />;
};

// Navbar مهمان برای صفحه Home
const GuestNavbar = () => {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 py-4 px-4 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-xl">E</span>
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Easy Learn
          </span>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-8">
          <a 
            href="/home" 
            className={`font-medium transition-colors duration-200 ${
              isActive('/home') 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            Home
          </a>
          <a 
            href="/about" 
            className={`font-medium transition-colors duration-200 ${
              isActive('/about') 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            About
          </a>
          <a 
            href="/courses" 
            className={`font-medium transition-colors duration-200 ${
              isActive('/courses') 
                ? 'text-blue-600 dark:text-blue-400' 
                : 'text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
          >
            Courses
          </a>
          <a 
            href="#pricing" 
            className="font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
          >
            Pricing
          </a>
          <a 
            href="#contact" 
            className="font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
          >
            Contact
          </a>
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center space-x-4">
          <a 
            href="/login" 
            className="px-5 py-2 text-gray-700 dark:text-gray-300 font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
          >
            Login
          </a>
          <a 
            href="/signup" 
            className="px-5 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Sign Up Free
          </a>
        </div>
      </div>
    </nav>
  );
};

export default NavbarSelector;