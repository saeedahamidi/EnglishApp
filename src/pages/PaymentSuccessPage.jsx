// // src/pages/PaymentSuccessPage.jsx
// import React, { useState, useEffect } from 'react';
// import { Link, useLocation, useNavigate } from 'react-router-dom';
// import { motion } from 'framer-motion';
// import { useTheme } from '../context/ThemeContext';
// import { useAuth } from '../context/AuthContext';

// const PaymentSuccessPage = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { isDark } = useTheme();
//   const { user } = useAuth();
//   const [loading, setLoading] = useState(true);
//   const [enrollment, setEnrollment] = useState(null);
//   const [course, setCourse] = useState(null);
  
//   const queryParams = new URLSearchParams(location.search);
//   const courseId = queryParams.get('courseId');
//   const transactionId = queryParams.get('transactionId');

//   useEffect(() => {
//     const verifyPaymentAndEnroll = async () => {
//       if (!courseId || !user) {
//         navigate('/browse-courses');
//         return;
//       }

//       try {
//         // Step 1: Verify payment with backend
//         const paymentResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/payment/verify`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${localStorage.getItem('token')}`
//           },
//           body: JSON.stringify({
//             courseId,
//             transactionId,
//             userId: user.id
//           })
//         });

//         const paymentData = await paymentResponse.json();

//         if (!paymentData.success) {
//           throw new Error('Payment verification failed');
//         }

//         // Step 2: Enroll user in course
//         const enrollResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/enrollment/${courseId}/enroll`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${localStorage.getItem('token')}`
//           },
//           body: JSON.stringify({
//             userId: user.id,
//             paymentId: paymentData.paymentId
//           })
//         });

//         const enrollData = await enrollResponse.json();

//         if (enrollData.success) {
//           setEnrollment(enrollData.enrollment);
          
//           // Step 3: Fetch course details
//           const courseResponse = await fetch(`https://englishapp-bf4s.onrender.com/api/courses/${courseId}`);
//           const courseData = await courseResponse.json();
          
//           if (courseData.success) {
//             setCourse(courseData.course);
//           }
          
//           // Step 4: Send enrollment email (optional)
//           await fetch(`https://englishapp-bf4s.onrender.com/api/email/enrollment-confirmation`, {
//             method: 'POST',
//             headers: {
//               'Content-Type': 'application/json',
//             },
//             body: JSON.stringify({
//               userId: user.id,
//               courseId: courseId,
//               email: user.email,
//               transactionId: transactionId || paymentData.transactionId
//             })
//           });
          
//         } else {
//           throw new Error('Enrollment failed');
//         }
//       } catch (error) {
//         console.error('Payment verification error:', error);
//         alert('There was an issue with your payment. Please contact support.');
//         navigate('/browse-courses');
//       } finally {
//         setLoading(false);
//       }
//     };

//     verifyPaymentAndEnroll();
//   }, [courseId, transactionId, user, navigate]);

//   if (loading) {
//     return (
//       <div className={`min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-emerald-900 ${isDark ? 'dark' : ''}`}>
//         <div className="max-w-2xl mx-auto px-4 py-16">
//           <div className="text-center">
//             <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
//             <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
//               Completing Your Enrollment...
//             </h3>
//             <p className="text-gray-600 dark:text-gray-400">
//               Please wait while we confirm your payment and grant course access
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (!enrollment || !course) {
//     return (
//       <div className={`min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-gray-900 dark:to-red-900 ${isDark ? 'dark' : ''}`}>
//         <div className="max-w-2xl mx-auto px-4 py-16">
//           <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
//             <div className="text-6xl mb-6">❌</div>
//             <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//               Enrollment Failed
//             </h1>
//             <p className="text-gray-600 dark:text-gray-400 mb-6">
//               There was an issue with your enrollment. Please contact support.
//             </p>
//             <Link
//               to="/browse-courses"
//               className="inline-block bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold transition-colors"
//             >
//               Back to Courses
//             </Link>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={`min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-emerald-900 ${isDark ? 'dark' : ''}`}>
//       <div className="max-w-4xl mx-auto px-4 py-12">
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           transition={{ duration: 0.5 }}
//           className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
//         >
//           {/* Success Header */}
//           <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-8 text-center">
//             <motion.div
//               initial={{ scale: 0 }}
//               animate={{ scale: 1 }}
//               transition={{ duration: 0.5, delay: 0.2 }}
//               className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4"
//             >
//               <div className="text-4xl text-green-600">🎉</div>
//             </motion.div>
//             <h1 className="text-3xl font-bold mb-2">Payment Successful!</h1>
//             <p className="text-green-100">
//               Welcome to {course.title}! Your enrollment has been confirmed.
//             </p>
//           </div>

//           <div className="p-8">
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
//               {/* Left Column - Course Details */}
//               <div>
//                 <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
//                   🎓 Course Details
//                 </h3>
//                 <div className="space-y-4">
//                   <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
//                     <div className="text-2xl mr-4">📚</div>
//                     <div>
//                       <p className="font-medium text-gray-900 dark:text-white">{course.title}</p>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">Course</p>
//                     </div>
//                   </div>
                  
//                   <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
//                     <div className="text-2xl mr-4">👤</div>
//                     <div>
//                       <p className="font-medium text-gray-900 dark:text-white">{course.instructor?.name || 'Instructor'}</p>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">Instructor</p>
//                     </div>
//                   </div>
                  
//                   <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
//                     <div className="text-2xl mr-4">📊</div>
//                     <div>
//                       <p className="font-medium text-gray-900 dark:text-white">{course.level}</p>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">Level</p>
//                     </div>
//                   </div>
                  
//                   <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
//                     <div className="text-2xl mr-4">⏱️</div>
//                     <div>
//                       <p className="font-medium text-gray-900 dark:text-white">{course.duration}</p>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">Duration</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Right Column - Access Details */}
//               <div>
//                 <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
//                   ✅ What's Next
//                 </h3>
//                 <div className="space-y-4">
//                   <div className="p-4 border border-green-200 dark:border-green-700 rounded-lg bg-green-50 dark:bg-green-900/20">
//                     <h4 className="font-semibold text-green-800 dark:text-green-300 mb-2">
//                       Course Access Granted
//                     </h4>
//                     <ul className="space-y-2 text-sm text-green-700 dark:text-green-400">
//                       <li>• Full course materials available</li>
//                       <li>• Download resources anytime</li>
//                       <li>• Community forum access</li>
//                       <li>• Certificate upon completion</li>
//                     </ul>
//                   </div>

//                   <div className="p-4 border border-blue-200 dark:border-blue-700 rounded-lg bg-blue-50 dark:bg-blue-900/20">
//                     <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
//                       Enrollment Details
//                     </h4>
//                     <div className="space-y-2 text-sm">
//                       <div className="flex justify-between">
//                         <span className="text-gray-600 dark:text-gray-400">Enrolled:</span>
//                         <span className="font-medium text-gray-900 dark:text-white">
//                           {new Date(enrollment.enrolledAt).toLocaleDateString()}
//                         </span>
//                       </div>
//                       <div className="flex justify-between">
//                         <span className="text-gray-600 dark:text-gray-400">Status:</span>
//                         <span className="font-medium text-green-600 dark:text-green-400">Active</span>
//                       </div>
//                       {enrollment.transactionId && (
//                         <div className="flex justify-between">
//                           <span className="text-gray-600 dark:text-gray-400">Transaction ID:</span>
//                           <span className="font-medium text-gray-900 dark:text-white text-xs">
//                             {enrollment.transactionId}
//                           </span>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Action Buttons */}
//             <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
//               <div className="flex flex-col sm:flex-row gap-4">
//                 <Link
//                   to={`/course/${courseId}`}
//                   className="flex-1 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white py-4 px-6 rounded-lg font-semibold text-center transition-all duration-200 transform hover:scale-105"
//                 >
//                   🚀 Start Learning Now
//                 </Link>
//                 <Link
//                   to="/my-courses"
//                   className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 py-4 px-6 rounded-lg font-semibold text-center transition-colors duration-200"
//                 >
//                   📚 View All My Courses
//                 </Link>
//                 <Link
//                   to="/dashboard"
//                   className="flex-1 border border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900 py-4 px-6 rounded-lg font-semibold text-center transition-colors duration-200"
//                 >
//                   🏠 Go to Dashboard
//                 </Link>
//               </div>
//             </div>

//             {/* Additional Information */}
//             <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
//               <p>
//                 A receipt has been sent to <span className="font-medium">{user?.email}</span>
//               </p>
//               <p className="mt-1">
//                 Need help? Contact{' '}
//                 <a href="mailto:support@englishmaster.com" className="text-blue-600 dark:text-blue-400 hover:underline">
//                   support@englishmaster.com
//                 </a>
//               </p>
//             </div>
//           </div>
//         </motion.div>
//       </div>
//     </div>
//   );
// };

// export default PaymentSuccessPage;