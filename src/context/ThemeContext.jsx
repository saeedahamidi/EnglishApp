// src/context/ThemeContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark' || 
           (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const value = {
    isDark,
    toggleTheme,
    setIsDark
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// اضافه کردن ThemeToggle component
export function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  
  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
    >
      {isDark ? '🌙' : '☀️'}
    </button>
  );
}


// // src/context/ThemeContext.jsx
// import React, { createContext, useState, useContext, useEffect } from 'react';

// const ThemeContext = createContext();

// export const useTheme = () => {
//   const context = useContext(ThemeContext);
//   if (!context) {
//     throw new Error('useTheme must be used within a ThemeProvider');
//   }
//   return context;
// };

// export const ThemeProvider = ({ children }) => {
//   const [isDark, setIsDark] = useState(false);

//   useEffect(() => {
//     const savedTheme = localStorage.getItem('theme');
//     if (savedTheme) {
//       setIsDark(savedTheme === 'dark');
//     } else {
//       const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
//       setIsDark(systemPrefersDark);
//     }
//   }, []);

//   useEffect(() => {
//     const root = document.documentElement;
//     if (isDark) {
//       root.classList.add('dark');
//     } else {
//       root.classList.remove('dark');
//     }
//     localStorage.setItem('theme', isDark ? 'dark' : 'light');
//   }, [isDark]);

//   const toggleTheme = () => {
//     setIsDark(prev => !prev);
//   };

//   const value = {
//     isDark,
//     toggleTheme,
//     theme: isDark ? 'dark' : 'light'
//   };

//   return (
//     <ThemeContext.Provider value={value}>
//       {children}
//     </ThemeContext.Provider>
//   );
// };

// // In your ThemeContext.jsx - Update the ThemeToggle component
// export const ThemeToggle = () => {
//   const { isDark, toggleTheme } = useTheme();

//   return (
//     <button
//       onClick={toggleTheme}
//       className="
//         p-2 rounded-lg 
//         bg-gray-100 dark:bg-gray-800 
//         text-gray-600 dark:text-gray-300 
//         hover:bg-gray-200 dark:hover:bg-gray-700 
//         transition-all duration-300
//         border border-gray-200 dark:border-gray-700
//         shadow-sm
//       "
//       aria-label="Toggle theme"
//       title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
//     >
//       <div className="w-5 h-5 flex items-center justify-center">
//         {isDark ? '🌙' : '☀️'}
//       </div>
//     </button>
//   );
// };