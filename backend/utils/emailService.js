const nodemailer = require('nodemailer');

// Create transporter با تنظیمات صحیح
const createTransporter = () => {
  console.log('🟡 Creating email transporter...');
  
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('❌ Missing email environment variables');
    throw new Error('Missing email configuration');
  }
  
  // حذف کامل فاصله‌ها و کاراکترهای اضافی
  const cleanEmail = process.env.EMAIL_USER.trim();
  const cleanPassword = process.env.EMAIL_PASS.replace(/\s/g, '');
  
  console.log('🔧 Email config:', {
    user: cleanEmail,
    hasPassword: !!cleanPassword,
    passwordLength: cleanPassword.length
  });

  // تنظیمات دقیق برای Gmail
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // استفاده از SSL
    auth: {
      user: cleanEmail,
      pass: cleanPassword,
    },
    tls: {
      rejectUnauthorized: false
    },
    debug: true, // برای دیباگ
    logger: true
  });
};

// تست اتصال ایمیل
const testEmailConnection = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ SMTP connection verified');
    return { success: true, message: 'Connection successful' };
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    return { success: false, message: error.message };
  }
};

// تابع اصلی ارسال کد به ایمیل
const sendResetCodeEmail = async (user, resetCode) => {
  console.log('📧 Sending reset code to:', user.email);
  console.log('🔑 Code:', resetCode);
  
  try {
    const transporter = createTransporter();
    
    await transporter.verify();
    console.log('✅ Transporter verified');
    
    const mailOptions = {
      from: `"Easy Learn" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `Your verification code: ${resetCode}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
          <h2 style="color: #4f46e5; text-align: center;">Easy Learn</h2>
          <h3 style="text-align: center;">Your Verification Code</h3>
          <div style="font-size: 36px; font-weight: bold; color: #4f46e5; text-align: center; margin: 30px 0; padding: 20px; background: #f8fafc; border-radius: 8px; letter-spacing: 5px;">
            ${resetCode}
          </div>
          <p style="text-align: center;">Enter this code to complete your login.</p>
          <p style="text-align: center; color: #64748b; font-size: 12px;">This code expires in 15 minutes.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="text-align: center; color: #94a3b8; font-size: 12px;">Easy Learn Team</p>
        </div>
      `,
      text: `Easy Learn\n\nYour verification code is: ${resetCode}\n\nThis code expires in 15 minutes.\n\nEasy Learn Team`
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent! Message ID:', info.messageId);
    return true;
    
  } catch (error) {
    console.error('❌ Email send failed:', error.message);
    console.error('Full error:', error);
    return false;
  }
};

const sendVerificationEmail = async (user, verificationToken) => {
  const resetCode = verificationToken.substring(0, 6);
  return await sendResetCodeEmail(user, resetCode);
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const resetCode = resetToken.substring(0, 6);
  return await sendResetCodeEmail(user, resetCode);
};

const sendTestEmail = async (email, subject, text) => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    
    const info = await transporter.sendMail({
      from: `"Easy Learn" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      text: text,
      html: `<p>${text}</p>`
    });
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const testGmailDirect = async (email) => {
  return await sendTestEmail(email, 'Gmail Direct Test', 'This is a direct Gmail test.');
};

module.exports = {
  sendResetCodeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  testEmailConnection,
  createTransporter,
  sendTestEmail,
  testGmailDirect
};








// const nodemailer = require('nodemailer');

// // Create transporter with comprehensive error handling
// const createTransport = () => {
//   console.log('🟡 Creating email transporter...');
  
//   // Validate required environment variables
//   const requiredEnvVars = ['EMAIL_USER', 'EMAIL_PASS'];
//   const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
//   if (missingVars.length > 0) {
//     console.error('❌ Missing email environment variables:', missingVars);
//     throw new Error(`Missing email configuration: ${missingVars.join(', ')}`);
//   }
  
//   console.log('🔧 Email configuration loaded:', {
//     service: 'gmail',
//     user: process.env.EMAIL_USER,
//     from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
//     passwordLength: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : 0
//   });

//   // FIXED: Use createTransport instead of createTransporter
//   return nodemailer.createTransport({
//     service: 'gmail',
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.EMAIL_PASS,
//     },
//     // Enhanced connection settings
//     connectionTimeout: 30000,
//     greetingTimeout: 30000,
//     socketTimeout: 30000,
//     // Security settings
//     secure: false,
//     requireTLS: true,
//     tls: {
//       rejectUnauthorized: false
//     }
//   });
// };

// // Test email configuration
// const testEmailConnection = async () => {
//   let transporter;
//   try {
//     console.log('🧪 Testing email connection...');
    
//     // Check environment variables first
//     if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
//       throw new Error('Missing required email environment variables: EMAIL_USER, EMAIL_PASS');
//     }
    
//     transporter = createTransport();
    
//     // Verify SMTP connection
//     console.log('🔧 Verifying SMTP connection...');
//     await transporter.verify();
//     console.log('✅ SMTP connection verified successfully');
    
//     return { 
//       success: true, 
//       message: 'Email connection successful',
//       config: {
//         service: 'gmail',
//         user: process.env.EMAIL_USER,
//         from: process.env.EMAIL_FROM || process.env.EMAIL_USER
//       }
//     };
//   } catch (error) {
//     console.error('❌ Email connection test failed:', error.message);
//     return { 
//       success: false, 
//       message: `Email connection failed: ${error.message}`,
//       error: error.message,
//       config: {
//         service: 'gmail',
//         user: process.env.EMAIL_USER,
//         from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
//         hasPassword: !!process.env.EMAIL_PASS
//       }
//     };
//   }
// };

// // Send reset code email
// const sendResetCodeEmail = async (user, resetCode) => {
//   console.log('🎯 Starting email send process...');
//   console.log('📧 Recipient:', user.email);
//   console.log('🔑 Reset code:', resetCode);
//   console.log('🔑 From email:', process.env.EMAIL_USER);
//   console.log('🔑 Password set:', !!process.env.EMAIL_PASS);
  
//   // Check environment variables first
//   if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
//     console.error('❌ MISSING EMAIL ENV VARIABLES:');
//     console.error('EMAIL_USER:', process.env.EMAIL_USER);
//     console.error('EMAIL_PASS:', process.env.EMAIL_PASS ? '***' : 'NOT SET');
//     return false;
//   }

//   let transporter;
  
//   try {
//     console.log('📧 Creating transporter...');
//     transporter = createTransport();

//     console.log('🔧 Testing SMTP connection...');
//     await transporter.verify();
//     console.log('✅ SMTP connection successful');

//     // Simple email template (reduced complexity for testing)
//     const emailTemplate = `
//       <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
//         <h2 style="color: #4f46e5;">Easy Learn</h2>
//         <p>Hello <strong>${user.name}</strong>,</p>
//         <p>Your verification code is:</p>
//         <div style="font-size: 32px; font-weight: bold; color: #4f46e5; text-align: center; margin: 20px 0; padding: 20px; background: #f8fafc; border-radius: 8px;">
//           ${resetCode}
//         </div>
//         <p>Enter this code in the password field on the login page.</p>
//         <p><strong>Note:</strong> This code will expire in 15 minutes.</p>
//         <p>Best regards,<br>Easy Learn Team</p>
//       </div>
//     `;

//     const textVersion = `
// Easy Learn - Verification Code

// Hello ${user.name},

// Your verification code is: ${resetCode}

// Enter this code in the password field on the login page.

// This code will expire in 15 minutes.

// Best regards,
// Easy Learn Team
//     `.trim();

//     console.log('🔄 Sending email...');
//     const fromEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
//     const mailOptions = {
//       from: `"Easy Learn" <${fromEmail}>`,
//       to: user.email,
//       subject: `Your Verification Code: ${resetCode}`,
//       html: emailTemplate,
//       text: textVersion
//     };

//     console.log('📨 Mail options prepared');
//     const info = await transporter.sendMail(mailOptions);
    
//     console.log('✅ EMAIL SENT SUCCESSFULLY!');
//     console.log('📨 Message ID:', info.messageId);
//     console.log('✅ Response:', info.response);
    
//     return true;
    
//   } catch (error) {
//     console.error('❌ EMAIL SEND FAILED:');
//     console.error('Error:', error.message);
//     console.error('Code:', error.code);
    
//     if (error.responseCode) {
//       console.error('SMTP Response Code:', error.responseCode);
//     }
    
//     return false;
//   }
// };

// // Send verification email
// const sendVerificationEmail = async (user, verificationToken) => {
//   console.log('🔄 Sending verification email to:', user.email);
//   const verificationCode = verificationToken.substring(0, 6);
  
//   const tempUser = {
//     ...user.toObject(),
//     name: user.name || 'User'
//   };
  
//   return await sendResetCodeEmail(tempUser, verificationCode);
// };

// // Send password reset email
// const sendPasswordResetEmail = async (user, resetToken) => {
//   console.log('🔄 Sending password reset email to:', user.email);
//   const resetCode = resetToken.substring(0, 6);
  
//   const tempUser = {
//     ...user.toObject(),
//     name: user.name || 'User'
//   };
  
//   return await sendResetCodeEmail(tempUser, resetCode);
// };


// // Export all functions
// module.exports = {
//   sendResetCodeEmail,
//   sendVerificationEmail,
//   sendPasswordResetEmail,
//   testEmailConnection,
//   createTransport,

// };


