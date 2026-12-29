
// backend/routes/enroll.js
const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const { sendEnrollmentEmail } = require('../utils/emailService');

const router = express.Router();

// Enroll in course
router.post('/:courseId/enroll', async (req, res) => {
  try {
    const { courseId } = req.params;
    const { userId, name, email, password } = req.body;

    console.log('🟡 Enrollment request:', { courseId, userId, email });

    let user;

    // اگر کاربر لاگین نکرده باشد، باید ثبت‌نام کند
    if (!userId) {
      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'برای ثبت‌نام در دوره، لطفاً اطلاعات خود را وارد کنید'
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'این ایمیل قبلاً ثبت‌نام کرده است. لطفاً وارد شوید.'
        });
      }

      // Create new user
      user = new User({
        name,
        email,
        password,
        role: 'learner'
      });

      await user.save();
      console.log('✅ New user created for enrollment:', user._id);
    } else {
      // کاربر موجود است
      user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'کاربر یافت نشد'
        });
      }
    }

    // Find course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'دوره یافت نشد'
      });
    }

    // Check if already enrolled
    const isAlreadyEnrolled = user.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === courseId
    );

    if (isAlreadyEnrolled) {
      return res.status(400).json({
        success: false,
        message: 'شما قبلاً در این دوره ثبت‌نام کرده‌اید'
      });
    }

    // Add to user's enrolled courses
    user.enrolledCourses.push({
      courseId: courseId,
      enrolledAt: new Date()
    });

    // Add to course's learners
    if (!course.learners) {
      course.learners = [];
    }

    course.learners.push({
      user: user._id,
      enrolledAt: new Date()
    });

    course.studentsEnrolled = course.learners.length;

    await Promise.all([user.save(), course.save()]);

    // Send enrollment confirmation email
    await sendEnrollmentEmail(user, course);

    console.log('✅ User enrolled successfully:', {
      userId: user._id,
      courseId: courseId,
      courseTitle: course.title
    });

    res.json({
      success: true,
      message: 'ثبت‌نام در دوره با موفقیت انجام شد',
      enrollment: {
        courseId: course._id,
        courseTitle: course.title,
        enrolledAt: new Date()
      },
      user: userId ? undefined : {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('❌ Enrollment error:', error);
    res.status(500).json({
      success: false,
      message: 'خطا در ثبت‌نام دوره',
      error: error.message
    });
  }
});

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%5555555555
// Add to backend/routes/enroll.js
// Get user's enrolled courses
router.get('/user/:userId/courses', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId).populate({
      path: 'enrolledCourses.courseId',
      select: 'title description coverImage price level instructor duration'
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Format the courses with enrollment info
    const courses = user.enrolledCourses.map(enrollment => ({
      ...enrollment.courseId.toObject(),
      enrollmentId: enrollment._id,
      enrolledAt: enrollment.enrolledAt,
      progress: enrollment.progress || 0,
      completed: enrollment.completed || false
    }));
    
    res.json({
      success: true,
      courses,
      total: courses.length
    });
    
  } catch (error) {
    console.error('Get enrolled courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching enrolled courses'
    });
  }
});

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// Add this route to check enrollment status
router.get('/status/:courseId/:userId', async (req, res) => {
  try {
    const { courseId, userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.json({
        success: false,
        isEnrolled: false,
        message: 'User not found'
      });
    }

    const isEnrolled = user.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === courseId
    );
    
    res.json({
      success: true,
      isEnrolled
    });
    
  } catch (error) {
    console.error('Check enrollment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error checking enrollment',
      isEnrolled: false
    });
  }
});
module.exports = router;







