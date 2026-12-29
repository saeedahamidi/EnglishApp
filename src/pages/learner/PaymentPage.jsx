// src/pages/learner/PaymentPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PaymentPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/courses/${courseId}`);
      const data = await response.json();
      
      if (data.success) {
        setCourse(data.course);
      } else {
        alert('Course not found');
        navigate('/browse-courses');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      alert('Failed to load course details');
      navigate('/browse-courses');
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/payments/validate-coupon`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couponCode, courseId })
      });
      
      const data = await response.json();
      if (data.success) {
        setDiscount(data.discount);
        alert(`Coupon applied! ${data.discount}% discount added.`);
      } else {
        alert(data.message || 'Invalid coupon code');
      }
    } catch (error) {
      console.error('Error applying coupon:', error);
      alert('Failed to apply coupon');
    }
  };

  const calculateTotal = () => {
    if (!course) return 0;
    const price = course.isFree ? 0 : course.price;
    const discountAmount = (price * discount) / 100;
    return price - discountAmount;
  };

  const validateCardDetails = () => {
    if (cardDetails.number.length !== 16) {
      alert('Please enter a valid 16-digit card number');
      return false;
    }
    if (cardDetails.expiry.length !== 5 || !cardDetails.expiry.includes('/')) {
      alert('Please enter expiry date in MM/YY format');
      return false;
    }
    if (cardDetails.cvv.length !== 3) {
      alert('Please enter a valid 3-digit CVV');
      return false;
    }
    if (!cardDetails.name.trim()) {
      alert('Please enter cardholder name');
      return false;
    }
    return true;
  };

  const handlePayment = async () => {
    if (course.isFree) {
      // Enroll directly for free courses
      await enrollInCourse();
      return;
    }

    if (paymentMethod === 'credit_card' && !validateCardDetails()) {
      return;
    }

    setPaymentProcessing(true);

    try {
      const paymentData = {
        courseId,
        userId: user.id,
        amount: calculateTotal(),
        currency: 'USD',
        paymentMethod,
        ...(paymentMethod === 'credit_card' && { cardDetails })
      };

      const response = await fetch('https://englishapp-bf4s.onrender.com/api/payments/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentData)
      });

      const data = await response.json();
      
      if (data.success) {
        // Enroll user after successful payment
        await enrollInCourse();
        alert('Payment successful! You are now enrolled in the course.');
        navigate(`/course/${courseId}`);
      } else {
        alert(data.message || 'Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment processing failed. Please try again.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  const enrollInCourse = async () => {
    try {
      const response = await fetch(`https://englishapp-bf4s.onrender.com/api/enrollment/${courseId}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Enrollment failed');
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-gray-600 dark:text-gray-400">Course not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Order Summary */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">📦 Order Summary</h2>
              
              {/* Course Details */}
              <div className="flex items-start space-x-4 mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                {course.coverImage && (
                  <img
                    src={`https://englishapp-bf4s.onrender.com${course.coverImage}`}
                    alt={course.title}
                    className="w-20 h-20 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = '/images/default-course.jpg';
                    }}
                  />
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">{course.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{course.instructor?.name}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                    <span>📚 {course.level}</span>
                    <span>•</span>
                    <span>⏱️ {course.duration}</span>
                    <span>•</span>
                    <span>👥 {course.studentsEnrolled || 0} students</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {course.isFree ? 'FREE' : `$${course.price}`}
                  </p>
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Course Price</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {course.isFree ? 'Free' : `$${course.price}`}
                  </span>
                </div>
                
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Discount ({discount}%)</span>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      -${((course.price * discount) / 100).toFixed(2)}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-3">
                  <span className="font-bold text-gray-900 dark:text-white">Total</span>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    ${calculateTotal().toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Coupon Code */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Coupon Code
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    onClick={applyCoupon}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Security Badges */}
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 dark:text-green-400">🔒</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Secure Payment</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Your payment is encrypted and secure</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-2 bg-gray-100 dark:bg-gray-700 rounded">
                    <span className="text-xl">🛡️</span>
                    <p className="text-xs mt-1 text-gray-600 dark:text-gray-400">SSL Secure</p>
                  </div>
                  <div className="text-center p-2 bg-gray-100 dark:bg-gray-700 rounded">
                    <span className="text-xl">💳</span>
                    <p className="text-xs mt-1 text-gray-600 dark:text-gray-400">PCI DSS</p>
                  </div>
                  <div className="text-center p-2 bg-gray-100 dark:bg-gray-700 rounded">
                    <span className="text-xl">🔄</span>
                    <p className="text-xs mt-1 text-gray-600 dark:text-gray-400">30-Day Refund</p>
                  </div>
                </div>
              </div>
            </div>

            {/* User Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">👤 User Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Name</span>
                  <span className="font-medium text-gray-900 dark:text-white">{user.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Email</span>
                  <span className="font-medium text-gray-900 dark:text-white">{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Account Type</span>
                  <span className="font-medium text-gray-900 dark:text-white">Learner</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Payment Method */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">💳 Payment Method</h2>
              
              {/* Payment Method Selection */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <button
                  onClick={() => setPaymentMethod('credit_card')}
                  className={`p-4 border rounded-lg text-center transition-all ${
                    paymentMethod === 'credit_card'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="text-2xl mb-2">💳</div>
                  <span className="text-sm font-medium">Credit Card</span>
                </button>
                
                <button
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-4 border rounded-lg text-center transition-all ${
                    paymentMethod === 'paypal'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="text-2xl mb-2">🔵</div>
                  <span className="text-sm font-medium">PayPal</span>
                </button>
                
                <button
                  onClick={() => setPaymentMethod('stripe')}
                  className={`p-4 border rounded-lg text-center transition-all ${
                    paymentMethod === 'stripe'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="text-2xl mb-2">💳</div>
                  <span className="text-sm font-medium">Stripe</span>
                </button>
              </div>

              {/* Credit Card Form */}
              {paymentMethod === 'credit_card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({...cardDetails, number: e.target.value.replace(/\D/g, '').slice(0, 16)})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, '');
                          if (value.length > 2) {
                            value = value.slice(0, 2) + '/' + value.slice(2, 4);
                          }
                          setCardDetails({...cardDetails, expiry: value});
                        }}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '').slice(0, 3)})}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* PayPal Payment */}
              {paymentMethod === 'paypal' && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🔵</div>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    You will be redirected to PayPal to complete your payment securely.
                  </p>
                  <button
                    onClick={handlePayment}
                    disabled={paymentProcessing}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {paymentProcessing ? 'Redirecting...' : 'Pay with PayPal'}
                  </button>
                </div>
              )}

              {/* Stripe Payment */}
              {paymentMethod === 'stripe' && (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">💳</div>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Secure payment powered by Stripe. Your card details are never stored on our servers.
                  </p>
                  <button
                    onClick={handlePayment}
                    disabled={paymentProcessing}
                    className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {paymentProcessing ? 'Processing...' : 'Pay with Stripe'}
                  </button>
                </div>
              )}

              {/* Terms and Conditions */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <label className="flex items-start space-x-2">
                  <input
                    type="checkbox"
                    required
                    className="mt-1"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    I agree to the Terms of Service and Privacy Policy. I understand that I will receive access to the course immediately after payment.
                  </span>
                </label>
              </div>

              {/* Pay Button */}
              <button
                onClick={handlePayment}
                disabled={paymentProcessing || (course.isFree ? false : paymentMethod === 'credit_card' && !validateCardDetails())}
                className="w-full mt-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {paymentProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <span>🔒</span>
                    <span>Pay ${calculateTotal().toFixed(2)}</span>
                  </>
                )}
              </button>

              {/* Free Course Enrollment */}
              {course.isFree && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    This course is free! Click the button above to enroll immediately.
                  </p>
                </div>
              )}

              {/* Refund Policy */}
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  💡 <strong>30-Day Money-Back Guarantee:</strong> If you're not satisfied with the course, request a full refund within 30 days. No questions asked.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;