import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function EnrollmentsPage() {
  const { isDark } = useTheme();

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          🎓 My Enrollments
        </h1>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📖</div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Your enrolled courses will appear here
          </p>
        </div>
      </div>
    </div>
  );
}

