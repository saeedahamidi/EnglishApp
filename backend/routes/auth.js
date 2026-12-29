const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { 
  sendResetCodeEmail, 
  sendVerificationEmail, 
  sendPasswordResetEmail,
  testEmailConnection,
  sendTestEmail,
  testGmailDirect
} = require('../utils/emailService');

const router = express.Router();
// افزودن middleware برای چک کردن توکن

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    
    req.user = user;
    next();
  });
};
// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Generate 6-digit reset code
const generateResetCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Debug password format
router.get('/debug-env', (req, res) => {
  const emailPass = process.env.EMAIL_PASS;
  
  console.log('🔍 DEBUG ENVIRONMENT VARIABLES:');
  console.log('EMAIL_USER:', process.env.EMAIL_USER);
  console.log('EMAIL_PASS exists:', !!emailPass);
  console.log('EMAIL_PASS length:', emailPass ? emailPass.length : 0);
  console.log('EMAIL_PASS contains spaces:', emailPass ? emailPass.includes(' ') : false);
  console.log('EMAIL_PASS raw:', `"${emailPass}"`);
  
  res.json({
    emailUser: process.env.EMAIL_USER,
    emailPassExists: !!emailPass,
    emailPassLength: emailPass ? emailPass.length : 0,
    hasSpaces: emailPass ? emailPass.includes(' ') : false,
    rawPassword: emailPass
  });
});

// Ultra simple email test

router.post('/ultra-simple-test', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🧪 ULTRA SIMPLE EMAIL TEST');
    console.log('📧 To:', email);
    console.log('🔑 EMAIL_USER:', process.env.EMAIL_USER);
    console.log('🔑 EMAIL_PASS exists:', !!process.env.EMAIL_PASS);
    
    const nodemailer = require('nodemailer');
    
    // Remove any spaces from password
    const cleanPassword = process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '') : '';
    console.log('🔑 Clean password length:', cleanPassword.length);
    
    // CORRECTED: Use createTransport (not createTransporter)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: cleanPassword,
      },
    });

    console.log('🔧 Verifying connection...');
    await transporter.verify();
    console.log('✅ Connection verified!');

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'ULTRA SIMPLE TEST - Easy Learn',
      text: 'This is an ultra simple test email! If you receive this, email is working!',
    };

    console.log('📨 Sending email...');
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ SUCCESS! Email sent!');
    console.log('📨 Message ID:', info.messageId);
    
    res.json({
      success: true,
      message: 'Email sent successfully! Check your inbox.',
      messageId: info.messageId
    });
    
  } catch (error) {
    console.error('❌ ULTRA SIMPLE TEST FAILED:');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    
    res.status(500).json({
      success: false,
      message: 'Test failed',
      error: error.message,
      code: error.code
    });
  }
});
// SUPER SIMPLE TEST - Minimal code
router.post('/super-simple-test', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🧪 SUPER SIMPLE EMAIL TEST');
    console.log('📧 To:', email);
    
    const nodemailer = require('nodemailer');
    
    // Use createTransport (correct function name)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Already cleaned in your .env
      },
    });

    console.log('🔧 Testing connection...');
    await transporter.verify();
    console.log('✅ Connection good!');

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'SUPER SIMPLE TEST - Easy Learn',
      text: 'This is a super simple test! If you see this, email works!',
    });

    console.log('🎉 EMAIL SENT! Message ID:', info.messageId);
    
    res.json({
      success: true,
      message: 'Email sent successfully!',
      messageId: info.messageId
    });
    
  } catch (error) {
    console.error('❌ SUPER SIMPLE TEST FAILED:');
    console.error('Error:', error.message);
    
    res.json({
      success: false,
      message: 'Test failed',
      error: error.message
    });
  }
});
// Immediate debug for email sending
router.post('/immediate-debug', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🚨 IMMEDIATE DEBUG START');
    console.log('📧 Target email:', email);
    console.log('🔑 EMAIL_USER:', process.env.EMAIL_USER);
    
    const emailPass = process.env.EMAIL_PASS;
    console.log('🔑 EMAIL_PASS length:', emailPass ? emailPass.length : 'NOT SET');
    console.log('🔑 EMAIL_PASS has spaces:', emailPass ? emailPass.includes(' ') : 'N/A');
    
    // Test with cleaned password
    const cleanPass = emailPass ? emailPass.replace(/\s+/g, '') : '';
    console.log('🔑 Clean password length:', cleanPass.length);
    
    const nodemailer = require('nodemailer');
    
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: cleanPass,
      },
    });

    console.log('🔧 Testing connection...');
    try {
      await transporter.verify();
      console.log('✅ Connection successful!');
    } catch (connError) {
      console.error('❌ Connection failed:', connError.message);
      console.error('❌ Error code:', connError.code);
      return res.json({ success: false, error: connError.message });
    }

    console.log('📨 Attempting to send...');
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'IMMEDIATE DEBUG TEST',
      text: 'This is an immediate debug test email!',
    });

    console.log('🎉 EMAIL SENT SUCCESSFULLY!');
    console.log('📨 Message ID:', info.messageId);
    
    res.json({ 
      success: true, 
      message: 'Email sent!',
      messageId: info.messageId 
    });
    
  } catch (error) {
    console.error('💥 IMMEDIATE DEBUG FAILED:');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    console.error('Response:', error.response);
    
    res.json({ 
      success: false, 
      error: error.message,
      code: error.code
    });
  }
});
router.get('/instructor/courses', authenticateToken, async (req, res) => {
  // حالا req.user.id داریم
});
// Test email service with detailed diagnostics
router.post('/test-email-service', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🧪 Testing email service with detailed diagnostics...');
    
    // Test connection first
    const connectionTest = await testEmailConnection();
    console.log('🔧 Connection test result:', connectionTest);

    if (!connectionTest.success) {
      return res.status(500).json({
        success: false,
        message: 'Email connection failed',
        error: connectionTest.message,
        config: connectionTest.config
      });
    }

    // Test sending email
    const testUser = {
      name: 'Test User',
      email: email,
      toObject: function() { return this; }
    };

    const testCode = '123456';
    console.log('📨 Attempting to send test email...');
    const emailSent = await sendResetCodeEmail(testUser, testCode);

    res.json({
      success: true,
      emailSent,
      connection: connectionTest,
      message: emailSent ? 
        'Email sent successfully!' : 
        'Email sending failed - check server logs for details'
    });

  } catch (error) {
    console.error('❌ Email service test failed:', error);
    res.status(500).json({
      success: false,
      message: 'Email service test failed',
      error: error.message
    });
  }
});

// Direct Gmail test with simple configuration
router.post('/test-gmail-direct', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🧪 Testing Gmail directly...');
    console.log('📧 To:', email);
    console.log('🔑 Using email:', process.env.EMAIL_USER);
    console.log('🔑 Password length:', process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : 'NOT SET');
    
    const result = await testGmailDirect(email);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Gmail test email sent successfully!',
        messageId: result.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Gmail test failed',
        error: result.error
      });
    }
    
  } catch (error) {
    console.error('❌ Gmail direct test failed:', error);
    res.status(500).json({
      success: false,
      message: 'Gmail test failed',
      error: error.message
    });
  }
});

// Simple email test endpoint
router.post('/test-simple-email', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🧪 Testing simple email to:', email);
    
    const result = await sendTestEmail(
      email, 
      'Test Email from Easy Learn',
      'This is a test email from Easy Learn backend service.'
    );
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Test email sent successfully!',
        messageId: result.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Test email failed',
        error: result.error
      });
    }
    
  } catch (error) {
    console.error('❌ Simple email test failed:', error);
    res.status(500).json({
      success: false,
      message: 'Email test failed',
      error: error.message
    });
  }
});

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    console.log('🟡 Registration attempt:', { name, email, role });

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please fill all required fields'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      role: role || 'learner'
    });

    // Generate verification token
    const verificationToken = user.generateVerificationToken();
    
    await user.save();

    // Send verification email
    const emailSent = await sendVerificationEmail(user, verificationToken);

    // Generate JWT token
    const token = generateToken(user._id);

    console.log('✅ User registered successfully:', user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified
      },
      emailSent
    });

  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during registration. Please try again.',
      error: error.message
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🟡 Login attempt:', email);

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter email and password'
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update login stats
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save();

    // Generate JWT token
    const token = generateToken(user._id);

    console.log('✅ User logged in successfully:', user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        profileImage: user.profileImage
      }
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during login. Please try again.',
      error: error.message
    });
  }
});

// Send reset code to email
router.post('/send-reset-code', async (req, res) => {
  try {
    const { email } = req.body;

    console.log('🟡 Sending reset code to:', email);

    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address',
        emailSent: false
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('📭 Email not found:', email);
      return res.json({
        success: true,
        message: 'If the email exists, a reset code will be sent',
        emailSent: false
      });
    }

    console.log('✅ User found:', user.name);

    // Generate 6-digit code
    const resetCode = generateResetCode();
    
    user.resetPasswordCode = resetCode;
    user.resetPasswordCodeExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    console.log('✅ Reset code saved:', resetCode);

    // ارسال ایمیل واقعی
    let emailSent = false;
    
    try {
      emailSent = await sendResetCodeEmail(user, resetCode);
      console.log('📧 Email sent status:', emailSent);
    } catch (emailErr) {
      console.error('❌ Email error:', emailErr.message);
    }

    // همیشه کد رو برای دیباگ در کنسول نشون بده (نه در صفحه)
    console.log(`🔐 DEBUG - Reset code for ${email}: ${resetCode}`);
    
    if (emailSent) {
      res.json({
        success: true,
        message: 'Reset code sent to your email',
        emailSent: true
      });
    } else {
      // ایمیل فرستاده نشد - به کاربر بگو بعداً تلاش کنه
      // کد رو داخل response نمیفرستیم (فقط تو کنسول)
      res.status(503).json({
        success: false,
        message: 'Email service temporarily unavailable. Please try again in a few minutes.',
        emailSent: false
      });
    }

  } catch (error) {
    console.error('❌ Send reset code error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending reset code',
      emailSent: false
    });
  }
});

// Verify reset code and auto-login
router.post('/verify-reset-code', async (req, res) => {
  try {
    const { email, code } = req.body;

    console.log('🟡 Verifying reset code:', { email, code });

    // Basic validation
    if (!email || !code || code.length !== 6) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email and 6-digit code'
      });
    }

    const user = await User.findOne({
      email: email,
      resetPasswordCode: code,
      resetPasswordCodeExpires: { $gt: Date.now() }
    });

    if (!user) {
      console.log('❌ Invalid or expired reset code for:', email);
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code'
      });
    }

    console.log('✅ Reset code verified for user:', user.name);

    // Clear the reset code
    user.resetPasswordCode = undefined;
    user.resetPasswordCodeExpires = undefined;
    await user.save();

    // Generate JWT token for auto-login
    const token = generateToken(user._id);

    // Update login stats
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save();

    console.log('✅ User auto-logged in via reset code:', user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        profileImage: user.profileImage
      }
    });

  } catch (error) {
    console.error('❌ Verify reset code error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying reset code',
      error: error.message
    });
  }
});

// Verify email
router.get('/verify-email', async (req, res) => {
  try {
    const { token } = req.query;

    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification link'
      });
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Your email has been verified successfully'
    });

  } catch (error) {
    console.error('❌ Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying email',
      error: error.message
    });
  }
});

// Debug email configuration
router.post('/debug-email', async (req, res) => {
  try {
    const { email } = req.body;
    
    console.log('🔍 Detailed email debug for:', email);
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Test email configuration
    console.log('📧 Checking email configuration...');
    console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
    console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log('EMAIL_FROM:', process.env.EMAIL_FROM);
    console.log('EMAIL_PASS length:', process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : 'Not set');
    
    // Generate a test code
    const testCode = '999999';
    
    // Try to send email with detailed logging
    console.log('🟡 Attempting to send test email...');
    const emailSent = await sendResetCodeEmail(user, testCode);
    
    res.json({
      success: true,
      emailSent,
      user: {
        name: user.name,
        email: user.email
      },
      emailConfig: {
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        user: process.env.EMAIL_USER,
        from: process.env.EMAIL_FROM,
        passwordSet: !!process.env.EMAIL_PASS,
        passwordLength: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : 0
      }
    });
    
  } catch (error) {
    console.error('❌ Debug email error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});

// Forgot password (legacy - using token)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists or not
      return res.json({
        success: true,
        message: 'If the email exists in our system, a reset link will be sent'
      });
    }

    // Generate reset token
    const resetToken = user.generatePasswordReset();
    await user.save();

    // Send reset email
    const emailSent = await sendPasswordResetEmail(user, resetToken);

    res.json({
      success: true,
      message: 'Password reset link sent to your email',
      emailSent
    });

  } catch (error) {
    console.error('❌ Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending reset link',
      error: error.message
    });
  }
});

// Reset password (legacy - using token)
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset link'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Update password
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('❌ Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
});

// Validate reset token
router.get('/validate-reset-token/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset link'
      });
    }

    res.json({
      success: true,
      message: 'Valid reset link'
    });

  } catch (error) {
    console.error('❌ Token validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating token',
      error: error.message
    });
  }
});

// Get user by reset token for auto-login
router.get('/get-user-by-token/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    }).select('email name role');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset link'
      });
    }

    res.json({
      success: true,
      user: {
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error('❌ Get user by token error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting user information',
      error: error.message
    });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized access'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        profileImage: user.profileImage,
        enrolledCourses: user.enrolledCourses,
        createdCourses: user.createdCourses
      }
    });

  } catch (error) {
    console.error('❌ Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting user information',
      error: error.message
    });
  }
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Auth service is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;








