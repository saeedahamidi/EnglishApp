const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get user settings
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('settings preferences');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const defaultSettings = {
      language: 'english',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      autoPlay: true,
      downloadQuality: 'high',
      closedCaptions: true,
      playbackSpeed: '1.0',
      darkMode: false,
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      newsletter: true,
      privacy: {
        profileVisibility: 'public',
        showEmail: false,
        showPhone: false,
        allowMessages: true
      }
    };

    const settings = {
      ...defaultSettings,
      ...(user.settings || {})
    };

    res.json({
      success: true,
      settings
    });

  } catch (error) {
    console.error('❌ Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
});

// Update user settings
router.put('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const settings = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { settings: settings } },
      { new: true }
    ).select('settings');

    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: user.settings
    });

  } catch (error) {
    console.error('❌ Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings',
      error: error.message
    });
  }
});

// Reset settings to default
router.post('/:userId/reset', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { settings: {} } },
      { new: true }
    ).select('settings');

    res.json({
      success: true,
      message: 'Settings reset to default',
      settings: user.settings
    });

  } catch (error) {
    console.error('❌ Reset settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting settings',
      error: error.message
    });
  }
});

module.exports = router;