
// // src/components/Layout.jsx - CORRECTED VERSION
// import React from 'react';
// import { Outlet } from 'react-router-dom'; // MUST be from 'react-router-dom'
// import Navbar from './navbar/NavbarLearner'; // Default import if Navbar exports default
// import Sidebar from './sidebar/SidebarLearner'; // Default import if Sidebar exports default

// const Layout = () => {
//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Make sure Navbar and Sidebar are components, not objects */}
//       <Navbar />
      
//       <div className="flex">
//         <Sidebar />
        
//         <main className="flex-1 p-6">
//           {/* Outlet must be from react-router-dom */}
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// };

// // MUST export default
// export default Layout;

// // src/components/Layout.jsx - FIXED VERSION
// import React from 'react';
// import { Outlet } from 'react-router-dom'; // اضافه کردن این خط
// import Navbar from './Navbar';

// export default function Layout () {
//   return (
//     <div className="layout">
//       <Navbar />
//       <main className="main-content">
//         <Outlet /> {/* استفاده از Outlet به جای children */}
//       </main>
//     </div>
//   );
// };

