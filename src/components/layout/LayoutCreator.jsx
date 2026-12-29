

// src/components/layout/LayoutCreator.jsx
import React from 'react';
import NavbarCreator from '../navbar/NavbarCreator';

const LayoutCreator = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <NavbarCreator />
      <main className="flex-1 p-4 md:p-6">
        {children}
      </main>
    </div>
  );
};

export default LayoutCreator; // MUST be default export



