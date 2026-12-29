import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  HiOutlineMail, 
  HiOutlineLockClosed, 
  HiOutlineEye, 
  HiOutlineEyeOff, 
  HiOutlineExclamationCircle 
} from 'react-icons/hi';
import './TailwindStyle/LoginForm.tailwind.css';

export default function LoginFormPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '',
    resetCode: '' 
  });
  const [error, setError] = useState('');
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const navigate = useNavigate();
  const { login, loginWithResetCode, updateAuthManually } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccessMessage('');
  };

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return regex.test(email);
  };

  // Send reset code to email
  const handleSendResetCode = async () => {
    setLoading(true);
    setError('');

    if (!formData.email.trim() || !validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      setShowErrorDialog(true);
      setLoading(false);
      return;
    }

    try {
      console.log('🟡 Sending reset code to:', formData.email);
      
      const response = await fetch('https://englishapp-bf4s.onrender.com/api/auth/send-reset-code', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();
      console.log('📨 Reset code response:', data);

      if (data.success) {
        if (data.emailSent) {
          setResetCodeSent(true);
          setSuccessMessage('Reset code has been sent to your email!');
        } else {
          // Email failed but code generated
          setResetCodeSent(true);
          setSuccessMessage(`Email service issue. Use this code: ${data.debugCode}`);
        }
        setFormData({ ...formData, password: '', resetCode: '' });
      } else {
        setError(data.message || 'Failed to send reset code');
        setShowErrorDialog(true);
      }
    } catch (err) {
      console.error('❌ Send reset code error:', err);
      setError('Network error. Please check your connection.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  // Handle login with password or reset code
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    // Validation
    if (!formData.email.trim() || !validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      setShowErrorDialog(true);
      setLoading(false);
      return;
    }

    try {
      let result;

      if (forgotMode && resetCodeSent) {
        // Login with reset code
        if (!formData.resetCode || formData.resetCode.length !== 6) {
          setError('Please enter the 6-digit code');
          setShowErrorDialog(true);
          setLoading(false);
          return;
        }

        console.log('🟡 Verifying reset code...');
        
        // Use the new loginWithResetCode method from AuthContext
        result = await loginWithResetCode(formData.email, formData.resetCode);
        console.log('🔑 Reset code verification result:', result);

        if (result.success) {
          console.log('✅ Reset code login successful');
          console.log('👤 User role:', result.user.role);
          
          // Store user info in localStorage (already done in AuthContext, but double-check)
          localStorage.setItem('token', result.user.token || localStorage.getItem('token'));
          localStorage.setItem('userId', result.user.id);
          localStorage.setItem('userRole', result.user.role);
          localStorage.setItem('userName', result.user.name);
          
          // Force update auth context to ensure it's synchronized
          updateAuthManually(result.user, localStorage.getItem('token'));
          
          // Wait a moment for state to update, then redirect
          setTimeout(() => {
            console.log('🎯 Redirecting user with role:', result.user.role);
            if (result.user.role === 'creator') {
              navigate('/create-course', { replace: true });
            } else {
              navigate('/questions', { replace: true });
            }
          }, 100);
          
          return; // Important: return here to prevent further execution
        } else {
          setError(result.message || 'Invalid reset code');
          setShowErrorDialog(true);
        }
      } else {
        // Normal login with password
        if (!formData.password || formData.password.length < 6) {
          setError('Password must be at least 6 characters long');
          setShowErrorDialog(true);
          setLoading(false);
          return;
        }

        result = await login(formData.email, formData.password);
        console.log('🔑 Login result:', result);

        if (result.success) {
          // Store user info (already done in AuthContext)
          localStorage.setItem('userId', result.user.id);
          localStorage.setItem('userRole', result.user.role);
          localStorage.setItem('userName', result.user.name);
          
          // Redirect based on user role
          if (result.user.role === 'creator') {
            navigate('/create-course', { replace: true });
          } else {
            navigate('/questions', { replace: true });
          }
        } else {
          setError(result.message || 'Login failed');
          setShowErrorDialog(true);
        }
      }

    } catch (err) {
      console.error('❌ Request error:', err);
      setError('Network error. Please check your connection.');
      setShowErrorDialog(true);
    } finally {
      setLoading(false);
    }
  };

  // Reset forgot password mode
  const resetForgotMode = () => {
    setForgotMode(false);
    setResetCodeSent(false);
    setFormData({ ...formData, password: '', resetCode: '' });
    setError('');
    setSuccessMessage('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <h1 className="login-title">
            Welcome Back
          </h1>
          <p className="login-subtitle">
            {forgotMode 
              ? (resetCodeSent ? 'Enter your reset code' : 'Reset your password')
              : 'Sign in to your account'
            }
          </p>
        </div>

        {/* Login Form */}
        <div className="form-container">
          <form onSubmit={handleSubmit} className="form-group">
            {/* Email Field */}
            <div>
              <label className="form-label form-label-with-icon">
                <HiOutlineMail className="w-4 h-4" />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                className={`input-field ${(loading || (forgotMode && resetCodeSent)) ? 'input-field-disabled' : ''}`}
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                disabled={loading || (forgotMode && resetCodeSent)}
              />
            </div>

            {/* Password or Reset Code Field */}
            {!forgotMode ? (
              <div>
                <label className="form-label form-label-with-icon">
                  <HiOutlineLockClosed className="w-4 h-4" />
                  Password
                </label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="input-field"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <HiOutlineEye className="w-5 h-5" />
                    ) : (
                      <HiOutlineEyeOff className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            ) : resetCodeSent ? (
              <div>
                <label className="form-label">
                  Reset Code (6-digit)
                </label>
                <input
                  type="text"
                  name="resetCode"
                  className="input-code-field"
                  value={formData.resetCode}
                  onChange={handleChange}
                  placeholder="123456"
                  maxLength="6"
                  disabled={loading}
                />
                <p className="info-text">
                  Enter the 6-digit code sent to your email
                </p>
              </div>
            ) : null}

            {/* Forgot Password Link */}
            {!forgotMode && (
              <div className="link-forgot">
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => setForgotMode(true)}
                  disabled={loading}
                >
                  Forgot your password?
                </button>
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div className="success-message">
                <p className="success-text">{successMessage}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="action-buttons">
              {forgotMode && !resetCodeSent && (
                <button
                  type="button"
                  onClick={handleSendResetCode}
                  disabled={loading}
                  className="btn-secondary"
                >
                  {loading ? (
                    <div className="loading-container">
                      <div className="loading-spinner"></div>
                      Sending Code...
                    </div>
                  ) : (
                    'Send Reset Code'
                  )}
                </button>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? (
                  <div className="loading-container">
                    <div className="loading-spinner"></div>
                    {forgotMode ? 'Signing In...' : 'Signing In...'}
                  </div>
                ) : (
                  forgotMode ? 'Sign In with Code' : 'Sign In'
                )}
              </button>
            </div>

            {/* Back to Login Link */}
            {forgotMode && (
              <div className="divider">
                <button
                  type="button"
                  className="btn-back"
                  onClick={resetForgotMode}
                  disabled={loading}
                >
                  ← Back to Sign In
                </button>
              </div>
            )}
          </form>

          {/* Sign Up Link */}
          <div className="divider">
            <p className="divider-text">
              Don't have an account?{' '}
              <button
                type="button"
                className="link-signup"
                onClick={() => navigate('/signup')}
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Error Dialog */}
      {showErrorDialog && (
        <div className="dialog-overlay">
          <div className="dialog-container">
            <div className="dialog-icon-wrapper">
              <HiOutlineExclamationCircle className="dialog-icon" />
            </div>
            <h3 className="dialog-title">
              {error.includes('reset code') && !error.includes('Invalid') ? 'Code Sent' : 'Error'}
            </h3>
            <p className="dialog-message">{error}</p>
            <button
              className="btn-dialog"
              onClick={() => setShowErrorDialog(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}











