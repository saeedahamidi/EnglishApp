const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');

// Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('📱 Fetching profile for user:', userId);

    const user = await User.findById(userId).select('-password -resetPasswordCode -resetPasswordCodeExpires');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's enrolled courses count and progress
    const enrolledCourses = await Course.find({
      'learners.user': userId
    });

    const profileData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      emailVerified: user.emailVerified,
      joinDate: user.createdAt,
      stats: {
        enrolledCourses: enrolledCourses.length,
        completedCourses: enrolledCourses.filter(c => {
          const learner = c.learners.find(l => l.user.toString() === userId);
          return learner?.completed || false;
        }).length,
        totalStudyTime: enrolledCourses.reduce((total, course) => {
          const learner = course.learners.find(l => l.user.toString() === userId);
          return total + (learner?.totalStudyTime || 0);
        }, 0),
        averageProgress: enrolledCourses.length > 0 ? 
          Math.round(enrolledCourses.reduce((sum, course) => {
            const learner = course.learners.find(l => l.user.toString() === userId);
            return sum + (learner?.progress || 0);
          }, 0) / enrolledCourses.length) : 0,
        streak: user.streak || 0
      },
      bio: user.bio || 'No bio yet',
      phone: user.phone || '',
      country: user.country || '',
      language: user.language || 'English',
      timezone: user.timezone || 'UTC',
      socialLinks: user.socialLinks || {},
      preferences: user.preferences || {}
    };

    res.json({
      success: true,
      profile: profileData
    });

  } catch (error) {
    console.error('❌ Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Update user profile
router.put('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;

    console.log('📱 Updating profile for user:', userId);

    // Remove restricted fields
    delete updateData.password;
    delete updateData.email;
    delete updateData.role;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -resetPasswordCode -resetPasswordCodeExpires');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: updatedUser
    });

  } catch (error) {
    console.error('❌ Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// Upload profile image
router.post('/:userId/upload-image', async (req, res) => {
  try {
    const { userId } = req.params;
    const { imageUrl } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { profileImage: imageUrl } },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile image updated successfully',
      profileImage: user.profileImage
    });

  } catch (error) {
    console.error('❌ Upload profile image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading profile image',
      error: error.message
    });
  }
});

// Change password
router.post('/:userId/change-password', async (req, res) => {
  try {
    const { userId } = req.params;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('❌ Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
});

module.exports = router;