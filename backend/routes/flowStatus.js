// backend/routes/flowStatus.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const FlowStatus = require('../models/FlowStatus');
const UserAnswers = require('../models/UserAnswers');

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'FlowStatus API is working!',
    timestamp: new Date().toISOString()
  });
});

// GET: Get flow status for a user
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    console.log('🔍 [FlowStatus] Checking flow status for user:', userId);

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Check if flow status exists
    let flowStatus = await FlowStatus.findOne({ user: userId });

    // If not exists, check if user has answers
    if (!flowStatus) {
      console.log('📝 [FlowStatus] No flow status found, checking user answers...');
      const userAnswers = await UserAnswers.findOne({ userId });
      
      // Create new flow status if user has answers
      flowStatus = new FlowStatus({
        user: userId,
        questionsCompleted: !!userAnswers,
        questionsData: userAnswers ? {
          answers: userAnswers.answers,
          analysis: userAnswers.analysis,
          submittedAt: userAnswers.submittedAt
        } : null
      });
      
      await flowStatus.save();
      console.log('✅ [FlowStatus] Created new flow status:', flowStatus._id);
    }

    res.json({
      success: true,
      flowStatus: {
        questionsCompleted: flowStatus.questionsCompleted,
        goalsCompleted: flowStatus.goalsCompleted,
        completedAt: flowStatus.completedAt,
        questionsData: flowStatus.questionsData,
        goalsData: flowStatus.goalsData,
        createdAt: flowStatus.createdAt,
        updatedAt: flowStatus.updatedAt
      }
    });

  } catch (error) {
    console.error('❌ [FlowStatus] Get flow status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking flow status',
      error: error.message
    });
  }
});

// POST: Mark questions as completed
router.post('/:userId/complete-questions', async (req, res) => {
  try {
    const { userId } = req.params;
    const { answers, analysis } = req.body;

    console.log('✅ [FlowStatus] Marking questions as completed for user:', userId);

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Check if user exists
    const User = require('../models/User');
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Find or create flow status
    let flowStatus = await FlowStatus.findOne({ user: userId });

    if (!flowStatus) {
      console.log('📝 [FlowStatus] Creating new flow status for user');
      flowStatus = new FlowStatus({ user: userId });
    }

    // Update flow status
    flowStatus.questionsCompleted = true;
    flowStatus.questionsData = {
      answers: answers || [],
      analysis: analysis || {},
      submittedAt: new Date()
    };

    await flowStatus.save();

    console.log('✅ [FlowStatus] Questions marked as completed:', flowStatus._id);

    res.json({
      success: true,
      message: 'Questions marked as completed',
      flowStatus: {
        questionsCompleted: flowStatus.questionsCompleted,
        goalsCompleted: flowStatus.goalsCompleted,
        completedAt: flowStatus.completedAt,
        questionsData: flowStatus.questionsData
      }
    });

  } catch (error) {
    console.error('❌ [FlowStatus] Complete questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving questions status',
      error: error.message
    });
  }
});

// POST: Mark goals as completed
router.post('/:userId/complete-goals', async (req, res) => {
  try {
    const { userId } = req.params;
    const { selectedGoals, studyPreferences } = req.body;

    console.log('🎯 [FlowStatus] Marking goals as completed for user:', userId);

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Check if user exists
    const User = require('../models/User');
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Find flow status
    let flowStatus = await FlowStatus.findOne({ user: userId });

    if (!flowStatus) {
      console.log('⚠️ [FlowStatus] Flow status not found, creating new one');
      flowStatus = new FlowStatus({ user: userId });
    }

    // Update flow status
    flowStatus.goalsCompleted = true;
    flowStatus.goalsData = {
      selectedGoals: selectedGoals || ['welcome_goal'],
      studyPreferences: studyPreferences || {},
      submittedAt: new Date()
    };

    // If both completed, set completedAt
    if (flowStatus.questionsCompleted && flowStatus.goalsCompleted) {
      flowStatus.completedAt = new Date();
      console.log('🎉 [FlowStatus] User completed entire flow!');
    }

    await flowStatus.save();

    console.log('✅ [FlowStatus] Goals marked as completed:', flowStatus._id);

    res.json({
      success: true,
      message: 'Goals marked as completed',
      flowStatus: {
        questionsCompleted: flowStatus.questionsCompleted,
        goalsCompleted: flowStatus.goalsCompleted,
        completedAt: flowStatus.completedAt,
        goalsData: flowStatus.goalsData
      }
    });

  } catch (error) {
    console.error('❌ [FlowStatus] Complete goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving goals status',
      error: error.message
    });
  }
});

// DELETE: Reset flow status (for testing)
router.delete('/:userId/reset', async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    const result = await FlowStatus.findOneAndDelete({ user: userId });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Flow status not found'
      });
    }

    console.log('🔄 [FlowStatus] Flow status reset for user:', userId);

    res.json({
      success: true,
      message: 'Flow status reset successfully'
    });

  } catch (error) {
    console.error('❌ [FlowStatus] Reset flow status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting flow status'
    });
  }
});

// GET: Get all flow statuses (for admin)
router.get('/', async (req, res) => {
  try {
    const flowStatuses = await FlowStatus.find()
      .populate('user', 'name email')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: flowStatuses.length,
      flowStatuses: flowStatuses
    });

  } catch (error) {
    console.error('❌ [FlowStatus] Get all error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching flow statuses'
    });
  }
});

module.exports = router;