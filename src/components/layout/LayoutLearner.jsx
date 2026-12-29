
// src/components/layout/LayoutLearner.jsx
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import NavbarLearner from '../navbar/NavbarLearner';
import SidebarLearner from '../sidebar/SidebarLearner';
import { useTheme } from '../../context/ThemeContext';
const LayoutLearner = () => {
  const { isDark } = useTheme();
  const location = useLocation();
  
  // صفحاتی که نباید منو داشته باشند
  const noLayoutPages = ['/learner/questions', '/learner/goals'];
  const shouldShowLayout = !noLayoutPages.includes(location.pathname);

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
      {/* Navbar و Sidebar فقط برای صفحات اصلی نمایش داده شود */}
      {shouldShowLayout ? (
        <>
          <NavbarLearner />
          <div className="flex">
            <div className="hidden lg:block w-64 flex-shrink-0">
              <SidebarLearner />
            </div>
            <main className="flex-1 p-4 md:p-6">
              <Outlet />
            </main>
          </div>
        </>
      ) : (
        // برای صفحات Questions و Goals فقط محتوا نمایش داده شود
        <main className="w-full">
          <Outlet />
        </main>
      )}
    </div>
  );
};

export default LayoutLearner;


