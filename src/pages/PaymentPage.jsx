// // src/pages/PaymentPage.jsx
// import React, { useState, useEffect } from 'react';
// import { useTheme } from '../context/ThemeContext';
// import { useParams, useNavigate } from 'react-router-dom';

// const PaymentPage = () => {
//   const { isDark } = useTheme();
//   const { courseId } = useParams();
//   const navigate = useNavigate();
  
//   const [course, setCourse] = useState(null);
//   const [paymentMethod, setPaymentMethod] = useState('card');
//   const [cardDetails, setCardDetails] = useState({
//     number: '',
//     expiry: '',
//     cvv: '',
//     name: ''
//   });
//   const [loading, setLoading] = useState(false);
//   const [promoCode, setPromoCode] = useState('');
//   const [discount, setDiscount] = useState(0);

//   useEffect(() => {
//     // Mock course data - replace with API call
//     const mockCourse = {
//       _id: courseId,
//       title: 'English Grammar Mastery',
//       description: 'Complete English grammar course for intermediate learners',
//       price: 49.99,
//       currency: 'USD',
//       instructor: 'John Smith',
//       duration: '12 weeks',
//       lessons: '48 lessons',
//       level: 'B1 Intermediate'
//     };
//     setCourse(mockCourse);
//   }, [courseId]);

// // In PaymentPage.jsx - Update the handlePayment function:
// const handlePayment = async (e) => {
//   e.preventDefault();
//   setLoading(true);
  
//   // Simulate payment processing
//   setTimeout(() => {
//     setLoading(false);
//     // Redirect to success page with course info
//     navigate(`/payment-success?courseId=${courseId}&courseName=${encodeURIComponent(course.title)}`);
//   }, 2000);
// };

//   const applyPromoCode = () => {
//     if (promoCode.toUpperCase() === 'WELCOME10') {
//       setDiscount(10);
//       alert('Promo code applied! 10% discount added.');
//     } else {
//       alert('Invalid promo code');
//     }
//   };

//   const calculateTotal = () => {
//     if (!course) return 0;
//     const subtotal = course.price;
//     const discountAmount = (subtotal * discount) / 100;
//     return subtotal - discountAmount;
//   };

//   if (!course) {
//     return (
//       <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
//         <div className="max-w-7xl mx-auto px-4 py-8">
//           <div className="text-center">
//             <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//             <p className="text-gray-600 dark:text-gray-400">Loading payment details...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 ${isDark ? 'dark' : ''}`}>
//       <div className="max-w-6xl mx-auto px-4 py-8">
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
//           {/* Course Summary */}
//           <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
//             <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
//               💳 Checkout
//             </h2>
            
//             <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 mb-6">
//               <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Course Summary</h3>
//               <div className="space-y-2">
//                 <div className="flex justify-between">
//                   <span className="text-gray-600 dark:text-gray-400">Course:</span>
//                   <span className="font-medium text-gray-900 dark:text-white">{course.title}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-gray-600 dark:text-gray-400">Instructor:</span>
//                   <span className="text-gray-900 dark:text-white">{course.instructor}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-gray-600 dark:text-gray-400">Level:</span>
//                   <span className="text-gray-900 dark:text-white">{course.level}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-gray-600 dark:text-gray-400">Duration:</span>
//                   <span className="text-gray-900 dark:text-white">{course.duration}</span>
//                 </div>
//               </div>
//             </div>

//             {/* Pricing */}
//             <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
//               <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Order Summary</h3>
//               <div className="space-y-2">
//                 <div className="flex justify-between">
//                   <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
//                   <span className="text-gray-900 dark:text-white">${course.price}</span>
//                 </div>
//                 {discount > 0 && (
//                   <div className="flex justify-between">
//                     <span className="text-gray-600 dark:text-gray-400">Discount:</span>
//                     <span className="text-green-600 dark:text-green-400">-${(course.price * discount / 100).toFixed(2)}</span>
//                   </div>
//                 )}
//                 <div className="flex justify-between border-t border-gray-200 dark:border-gray-600 pt-2">
//                   <span className="font-semibold text-gray-900 dark:text-white">Total:</span>
//                   <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
//                     ${calculateTotal().toFixed(2)}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* Promo Code */}
//             <div className="mt-6">
//               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                 Promo Code
//               </label>
//               <div className="flex space-x-2">
//                 <input
//                   type="text"
//                   value={promoCode}
//                   onChange={(e) => setPromoCode(e.target.value)}
//                   placeholder="Enter promo code"
//                   className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                 />
//                 <button
//                   onClick={applyPromoCode}
//                   className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
//                 >
//                   Apply
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* Payment Form */}
//           <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
//             <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
//               Payment Method
//             </h3>

//             {/* Payment Method Selection */}
//             <div className="grid grid-cols-3 gap-4 mb-6">
//               <button
//                 onClick={() => setPaymentMethod('card')}
//                 className={`p-4 border rounded-lg text-center transition-colors ${
//                   paymentMethod === 'card'
//                     ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
//                     : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
//                 }`}
//               >
//                 <div className="text-2xl mb-2">💳</div>
//                 <span className="text-sm font-medium">Credit Card</span>
//               </button>
              
//               <button
//                 onClick={() => setPaymentMethod('paypal')}
//                 className={`p-4 border rounded-lg text-center transition-colors ${
//                   paymentMethod === 'paypal'
//                     ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
//                     : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
//                 }`}
//               >
//                 <div className="text-2xl mb-2">🔵</div>
//                 <span className="text-sm font-medium">PayPal</span>
//               </button>
              
//               <button
//                 onClick={() => setPaymentMethod('crypto')}
//                 className={`p-4 border rounded-lg text-center transition-colors ${
//                   paymentMethod === 'crypto'
//                     ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
//                     : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
//                 }`}
//               >
//                 <div className="text-2xl mb-2">₿</div>
//                 <span className="text-sm font-medium">Crypto</span>
//               </button>
//             </div>

//             {paymentMethod === 'card' && (
//               <form onSubmit={handlePayment} className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                     Card Number
//                   </label>
//                   <input
//                     type="text"
//                     value={cardDetails.number}
//                     onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
//                     placeholder="1234 5678 9012 3456"
//                     className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     required
//                   />
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Expiry Date
//                     </label>
//                     <input
//                       type="text"
//                       value={cardDetails.expiry}
//                       onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
//                       placeholder="MM/YY"
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                       required
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       CVV
//                     </label>
//                     <input
//                       type="text"
//                       value={cardDetails.cvv}
//                       onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
//                       placeholder="123"
//                       className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                     Cardholder Name
//                   </label>
//                   <input
//                     type="text"
//                     value={cardDetails.name}
//                     onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
//                     placeholder="John Doe"
//                     className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                     required
//                   />
//                 </div>

//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold flex items-center justify-center space-x-2"
//                 >
//                   {loading ? (
//                     <>
//                       <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                       <span>Processing Payment...</span>
//                     </>
//                   ) : (
//                     <>
//                       <span>🔒</span>
//                       <span>Pay ${calculateTotal().toFixed(2)}</span>
//                     </>
//                   )}
//                 </button>
//               </form>
//             )}

//             {paymentMethod === 'paypal' && (
//               <div className="text-center">
//                 <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 mb-4">
//                   <div className="text-4xl mb-2">🔵</div>
//                   <p className="text-gray-600 dark:text-gray-400 mb-4">
//                     You will be redirected to PayPal to complete your payment
//                   </p>
//                   <button
//                     onClick={handlePayment}
//                     disabled={loading}
//                     className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
//                   >
//                     {loading ? 'Redirecting...' : 'Pay with PayPal'}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {paymentMethod === 'crypto' && (
//               <div className="text-center">
//                 <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-6 mb-4">
//                   <div className="text-4xl mb-2">₿</div>
//                   <p className="text-gray-600 dark:text-gray-400 mb-4">
//                     Crypto payment details will be shown after confirmation
//                   </p>
//                   <button
//                     onClick={handlePayment}
//                     disabled={loading}
//                     className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 transition-colors"
//                   >
//                     {loading ? 'Processing...' : 'Pay with Crypto'}
//                   </button>
//                 </div>
//               </div>
//             )}

//             {/* Security Notice */}
//             <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
//               <div className="flex items-center space-x-2">
//                 <span className="text-green-600 dark:text-green-400">🔒</span>
//                 <p className="text-sm text-green-800 dark:text-green-300">
//                   Your payment is secure and encrypted. We don't store your card details.
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default PaymentPage;