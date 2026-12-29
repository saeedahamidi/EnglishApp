const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const UserAnswers = require('../models/UserAnswers');

// Get comprehensive progress data
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { range = 'week' } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get all enrolled courses with progress
    const enrolledCourses = await Course.find({
      'learners.user': userId
    }).select('title coverImage description level category duration');

    // Calculate overall progress
    const enrolledProgress = enrolledCourses.map(course => {
      const learner = course.learners.find(l => l.user.toString() === userId);
      return {
        courseId: course._id,
        courseTitle: course.title,
        progress: learner?.progress || 0,
        completed: learner?.completed || false,
        lastActivity: learner?.lastActivity || null,
        courseDetails: {
          coverImage: course.coverImage,
          description: course.description,
          level: course.level,
          category: course.category,
          duration: course.duration
        }
      };
    });

    // Calculate overall progress percentage
    const overallProgress = enrolledProgress.length > 0 
      ? Math.round(enrolledProgress.reduce((sum, course) => sum + course.progress, 0) / enrolledProgress.length)
      : 0;

    // Get study time data (you'll need to track this in your actual app)
    const studyTime = {
      total: enrolledProgress.reduce((sum, course) => sum + (course.totalStudyTime || 0), 0),
      dailyAverage: 45, // This should come from actual data
      streak: user.streak || 0,
      totalSessions: 125
    };

    // Get skill progress from user answers
    const userAnswers = await UserAnswers.findOne({ userId });
    const skills = userAnswers?.analysis?.skills || [
      { name: 'Grammar', score: 78, improvement: 12 },
      { name: 'Vocabulary', score: 65, improvement: 8 },
      { name: 'Speaking', score: 55, improvement: 15 },
      { name: 'Listening', score: 82, improvement: 5 },
      { name: 'Writing', score: 70, improvement: 10 }
    ];

    // Generate weekly activity (in real app, get from activity logs)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyActivity = days.map(day => ({
      day,
      studyTime: Math.floor(Math.random() * 90) + 15,
      lessons: Math.floor(Math.random() * 6) + 1,
      quizzes: Math.floor(Math.random() * 3) + 1
    }));

    // Get achievements (you'll need to implement this)
    const achievements = [
      { title: '7 Day Streak', description: 'Studied for 7 consecutive days', icon: '🔥' },
      { title: 'Grammar Pro', description: 'Scored 90%+ on grammar tests', icon: '🏆' },
      { title: 'Vocabulary Builder', description: 'Learned 100+ new words', icon: '📖' }
    ];

    const progressData = {
      overallProgress,
      studyTime,
      skills,
      courses: enrolledProgress,
      achievements,
      weeklyActivity,
      stats: {
        enrolledCourses: enrolledCourses.length,
        completedCourses: enrolledProgress.filter(c => c.completed).length,
        averageScore: Math.round(skills.reduce((sum, skill) => sum + skill.score, 0) / skills.length),
        totalStudyTime: studyTime.total
      }
    };

    res.json({
      success: true,
      progress: progressData
    });

  } catch (error) {
    console.error('❌ Get progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching progress data',
      error: error.message
    });
  }
});

// Get detailed progress for a specific course
router.get('/course/:courseId/user/:userId', async (req, res) => {
  try {
    const { courseId, userId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const learner = course.learners.find(l => l.user.toString() === userId);
    if (!learner) {
      return res.status(404).json({
        success: false,
        message: 'User not enrolled in this course'
      });
    }

    // Calculate section progress
    const sectionProgress = course.sections.map((section, index) => ({
      sectionId: section._id,
      sectionTitle: section.title,
      sectionIndex: index,
      sectionType: section.sectionType,
      totalItems: (section.videos?.length || 0) + 
                  (section.audios?.length || 0) + 
                  (section.pdfs?.length || 0) +
                  (section.speakingTopics?.length || 0) +
                  (section.writingExercises?.length || 0) +
                  (section.grammarLessons?.length || 0) +
                  (section.readingLessons?.length || 0),
      completedItems: 0, // You need to track this
      progress: 0
    }));

    const progressData = {
      courseId: course._id,
      courseTitle: course.title,
      overallProgress: learner.progress || 0,
      enrolledAt: learner.enrolledAt,
      lastActivity: learner.lastActivity,
      totalStudyTime: learner.totalStudyTime || 0,
      sectionProgress,
      completed: learner.completed || false,
      certificateEligible: learner.progress >= 100
    };

    res.json({
      success: true,
      progress: progressData
    });

  } catch (error) {
    console.error('❌ Get course progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course progress',
      error: error.message
    });
  }
});

module.exports = router;