// src/pages/SignupPage.jsx
import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function SignupPage() {
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-md mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
          📝 Sign Up
        </h1>
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🌟</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Sign up functionality will be implemented here
          </p>
        </div>
      </div>
    </div>
  );
}