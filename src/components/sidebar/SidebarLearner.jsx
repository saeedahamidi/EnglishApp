import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SidebarLearner = () => {
  const location = useLocation();
  const { user } = useAuth();

  const sidebarItems = [
    {
      title: 'Learning',
      items: [
      
        { path: '/tests', label: '📝 Tests', icon: '📝' },
        { path: '/certificates', label: '📜 Certificates', icon: '📜' },
      ]
    },
   
    {
      title: 'Community',
      items: [
        { path: '/study-groups', label: '👥 Study Groups', icon: '👥' },
        { path: '/ask-tutor', label: '❓ Ask Tutor', icon: '❓' },
      ]
    }
  ];

  // Quick Stats - این بخش می‌تواند از API پر شود
  const quickStats = [
    { label: 'Active Courses', value: user?.stats?.activeCourses || 0, color: 'blue' },
    { label: 'Study Hours', value: user?.stats?.studyHours || 0, color: 'green' },
    { label: 'Streak', value: user?.stats?.streak || 0, color: 'orange' },
  ];

  return (
    <div className="hidden lg:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto">
      {/* User Info */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{user?.email}</p>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {quickStats.map((stat, index) => (
            <div key={index} className="text-center">
              <p className={`text-lg font-bold text-${stat.color}-600 dark:text-${stat.color}-400`}>
                {stat.value}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 p-4 space-y-6">
        {sidebarItems.map((section, sectionIndex) => (
          <div key={sectionIndex}>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              {section.title}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    location.pathname === item.path
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          Quick Actions
        </h3>
        <div className="space-y-2">
          <Link
            to="/browse-courses"
            className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <span className="mr-2">🔍</span>
            Find New Courses
          </Link>
          <Link
            to="/payment"
            className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            <span className="mr-2">💳</span>
            Payment History
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SidebarLearner;