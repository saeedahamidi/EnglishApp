// backend/routes/learnerFlow.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const UserAnswers = require('../models/UserAnswers');
const User = require('../models/User');

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'LearnerFlow API is working!',
    timestamp: new Date().toISOString()
  });
});


// در learnerFlow.js
router.post('/:userId/update-flow', async (req, res) => {
  try {
    const { userId } = req.params;
    const { step, status } = req.body; // step: 'questions', 'goals', 'recommendations'
    
    const updateData = {};
    if (step === 'questions') updateData['flowStatus.questionsCompleted'] = status;
    if (step === 'goals') updateData['flowStatus.goalsCompleted'] = status;
    if (step === 'recommendations') updateData['flowStatus.recommendationsViewed'] = status;
    
    updateData['flowStatus.lastUpdated'] = new Date();
    if (status) updateData['flowStatus.completedAt'] = new Date();
    
    const userAnswers = await UserAnswers.findOneAndUpdate(
      { userId },
      { $set: updateData },
      { new: true, upsert: true }
    );
    
    res.json({ success: true, flowStatus: userAnswers.flowStatus });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/:userId/flow-status', async (req, res) => {
  try {
    const { userId } = req.params;
    const userAnswers = await UserAnswers.findOne({ userId });
    
    if (!userAnswers) {
      return res.json({ 
        success: true, 
        flowStatus: {
          questionsCompleted: false,
          goalsCompleted: false,
          recommendationsViewed: false,
          completedAt: null
        }
      });
    }
    
    res.json({ success: true, flowStatus: userAnswers.flowStatus || {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


// Get recommendations based on user answers - IMPROVED VERSION
router.get('/:userId/recommendations', async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('🎯 [LearnerFlow] Getting recommendations for user:', userId);

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log(`👤 [LearnerFlow] User found: ${user.name} (${user.email})`);

    // Get user answers
    const userAnswers = await UserAnswers.findOne({ userId });
    
    // If no answers, return ALL published courses sorted by popularity
    if (!userAnswers || !userAnswers.answers || userAnswers.answers.length === 0) {
      console.log('⚠️ [LearnerFlow] No user answers found, returning ALL popular published courses');
      
      const allPublishedCourses = await Course.find({ 
        isPublished: true 
      })
      .sort({ 
        studentsEnrolled: -1, 
        rating: -1,
        createdAt: -1 
      })
      .limit(12);

      console.log(`📊 [LearnerFlow] Found ${allPublishedCourses.length} published courses for new user`);

      const formattedCourses = allPublishedCourses.map(course => ({
        _id: course._id,
        title: course.title,
        description: course.description,
        shortDescription: course.shortDescription,
        level: course.level || 'Not specified',
        category: course.category || 'General',
        price: course.price || 0,
        isFree: course.price === 0 || course.isFree,
        coverImage: course.coverImage,
        instructor: course.instructor || { name: 'Instructor' },
        studentsEnrolled: course.studentsEnrolled || 0,
        rating: course.rating || 0,
        duration: course.duration || 'Self-paced',
        totalLessons: course.totalLessons || 0,
        tags: course.tags || []
      }));

      return res.json({
        success: true,
        recommendations: formattedCourses,
        analysis: null,
        count: formattedCourses.length,
        message: 'Showing popular courses for new users'
      });
    }

    // User has answers - proceed with analysis
    const analysis = userAnswers.analysis || {
      level: 'beginner',
      interests: ['general'],
      learningStyle: 'mixed',
      goal: 'general'
    };

    console.log('🔍 [LearnerFlow] User analysis:', JSON.stringify(analysis, null, 2));

    // STEP 1: Get ALL published courses
    console.log('📥 [LearnerFlow] Fetching all published courses...');
    const allPublishedCourses = await Course.find({ 
      isPublished: true 
    })
    .sort({ 
      studentsEnrolled: -1, 
      rating: -1,
      createdAt: -1 
    });

    console.log(`📊 [LearnerFlow] Total published courses found: ${allPublishedCourses.length}`);

    // Log sample of courses for debugging
    if (allPublishedCourses.length > 0) {
      console.log('📋 [LearnerFlow] Sample courses:');
      allPublishedCourses.slice(0, 3).forEach((course, i) => {
        console.log(`  ${i+1}. ${course.title} | Level: ${course.level} | Category: ${course.category} | Published: ${course.isPublished}`);
      });
    }

    // STEP 2: Apply intelligent filtering with scoring system
    const scoredCourses = allPublishedCourses.map(course => {
      let score = 0;
      
      // Base score for being published
      score += 10;
      
      const courseLevel = (course.level || 'beginner').toLowerCase().trim();
      const userLevel = (analysis.level || 'beginner').toLowerCase().trim();
      
      // Level matching - more flexible matching
      if (courseLevel === userLevel) {
        score += 50; // Exact match
      } else if (
        (userLevel === 'beginner' && ['beginner', 'intermediate'].includes(courseLevel)) ||
        (userLevel === 'intermediate' && ['beginner', 'intermediate', 'advanced'].includes(courseLevel)) ||
        (userLevel === 'advanced' && ['intermediate', 'advanced'].includes(courseLevel)) ||
        (userLevel === 'not sure' && ['beginner', 'intermediate'].includes(courseLevel))
      ) {
        score += 30; // Compatible level
      } else {
        score += 10; // Other levels still get some points
      }
      
      // Goal/Interest matching
      if (analysis.goal || (analysis.interests && analysis.interests.length > 0)) {
        const interestsToMatch = [];
        
        // Map goal to categories
        if (analysis.goal) {
          const goalMap = {
            'career': ['business', 'professional', 'work'],
            'academic': ['grammar', 'writing', 'academic', 'exam'],
            'exam': ['exam', 'test', 'ielts', 'toefl'],
            'travel': ['travel', 'conversation', 'speaking'],
            'general': ['grammar', 'vocabulary', 'speaking', 'writing', 'general']
          };
          
          if (goalMap[analysis.goal]) {
            interestsToMatch.push(...goalMap[analysis.goal]);
          }
        }
        
        // Map interests to categories
        if (analysis.interests && analysis.interests.length > 0) {
          analysis.interests.forEach(interest => {
            const interestMap = {
              'professional': ['business', 'professional'],
              'academic': ['academic', 'grammar', 'writing'],
              'exam_preparation': ['exam', 'test'],
              'travel': ['travel', 'conversation'],
              'general': ['general', 'grammar', 'vocabulary']
            };
            
            if (interestMap[interest]) {
              interestsToMatch.push(...interestMap[interest]);
            }
          });
        }
        
        // Check if course matches any interest
        const courseCategory = (course.category || '').toLowerCase();
        const courseDescription = (course.description || '').toLowerCase();
        const courseTitle = (course.title || '').toLowerCase();
        
        if (interestsToMatch.length > 0) {
          const matchesInterest = interestsToMatch.some(interest => 
            courseCategory.includes(interest) ||
            courseDescription.includes(interest) ||
            courseTitle.includes(interest)
          );
          
          if (matchesInterest) {
            score += 40;
          }
        }
      }
      
      // Free courses bonus for beginners
      if (userLevel === 'beginner' && (course.price === 0 || course.isFree === true)) {
        score += 25;
      }
      
      // Popularity bonus
      if (course.studentsEnrolled && course.studentsEnrolled > 100) {
        score += Math.min(20, course.studentsEnrolled / 50);
      }
      
      // Rating bonus
      if (course.rating && course.rating >= 4.0) {
        score += (course.rating - 4) * 10;
      }
      
      // Variety bonus - prefer different categories
      // (will be applied later in the sorting)
      
      return {
        ...course.toObject(),
        score: Math.round(score)
      };
    });

    // STEP 3: Sort by score
    scoredCourses.sort((a, b) => b.score - a.score);

    console.log(`📈 [LearnerFlow] Top 3 scored courses:`);
    scoredCourses.slice(0, 3).forEach((course, i) => {
      console.log(`  ${i+1}. ${course.title} - Score: ${course.score} - Level: ${course.level}`);
    });

    // STEP 4: Ensure variety in recommendations
    const recommended = [];
    const seenCategories = new Set();
    
    for (const course of scoredCourses) {
      if (recommended.length >= 12) break;
      
      const category = course.category || 'General';
      
      // If we haven't seen this category yet, or randomly include for variety
      if (!seenCategories.has(category) || recommended.length < 6 || Math.random() > 0.5) {
        recommended.push(course);
        seenCategories.add(category);
      }
    }

    // If we still don't have enough courses, add more
    if (recommended.length < 6) {
      const needed = 6 - recommended.length;
      const additional = scoredCourses
        .filter(c => !recommended.some(r => r._id.toString() === c._id.toString()))
        .slice(0, needed);
      
      recommended.push(...additional);
    }

    // STEP 5: Format courses for response
    const formattedCourses = recommended.map(course => ({
      _id: course._id,
      title: course.title,
      description: course.description,
      shortDescription: course.shortDescription,
      level: course.level || 'Not specified',
      category: course.category || 'General',
      price: course.price || 0,
      isFree: course.price === 0 || course.isFree,
      coverImage: course.coverImage,
      instructor: course.instructor || { name: 'Instructor' },
      studentsEnrolled: course.studentsEnrolled || 0,
      rating: course.rating || 0,
      duration: course.duration || 'Self-paced',
      totalLessons: course.totalLessons || 0,
      tags: course.tags || [],
      score: course.score // Include for debugging
    }));

    console.log(`✅ [LearnerFlow] Returning ${formattedCourses.length} recommended courses`);

    res.json({
      success: true,
      recommendations: formattedCourses,
      analysis: analysis,
      count: formattedCourses.length,
      message: `Found ${formattedCourses.length} courses matching your profile`,
      debug: {
        userLevel: analysis.level,
        userGoal: analysis.goal,
        userInterests: analysis.interests,
        totalCourses: allPublishedCourses.length,
        filteredCourses: recommended.length
      }
    });

  } catch (error) {
    console.error('❌ [LearnerFlow] Recommendations error:', error);
    
    // Comprehensive fallback
    try {
      console.log('🔄 [LearnerFlow] Trying fallback...');
      
      const fallbackCourses = await Course.find({ isPublished: true })
        .limit(12)
        .sort({ studentsEnrolled: -1 });
      
      console.log(`🔄 [LearnerFlow] Fallback found ${fallbackCourses.length} courses`);
      
      const formattedCourses = fallbackCourses.map(course => ({
        _id: course._id,
        title: course.title,
        description: course.description,
        shortDescription: course.shortDescription,
        level: course.level || 'Not specified',
        category: course.category || 'General',
        price: course.price || 0,
        isFree: course.price === 0 || course.isFree,
        coverImage: course.coverImage,
        instructor: course.instructor || { name: 'Instructor' },
        studentsEnrolled: course.studentsEnrolled || 0,
        rating: course.rating || 0,
        duration: course.duration || 'Self-paced',
        totalLessons: course.totalLessons || 0,
        tags: course.tags || []
      }));

      return res.json({
        success: true,
        recommendations: formattedCourses,
        count: formattedCourses.length,
        message: 'Showing popular courses',
        error: error.message
      });
    } catch (fallbackError) {
      console.error('❌ [LearnerFlow] Fallback also failed:', fallbackError);
      
      return res.json({
        success: true,
        recommendations: [],
        count: 0,
        message: 'No courses available at the moment. Please try again later.'
      });
    }
  }
});

// Debug endpoint to see all available courses
router.get('/debug/all-courses', async (req, res) => {
  try {
    const courses = await Course.find({})
      .select('title level category isPublished studentsEnrolled instructor.name price coverImage')
      .sort({ createdAt: -1 })
      .limit(30);

    const publishedCount = await Course.countDocuments({ isPublished: true });
    const totalCount = await Course.countDocuments({});

    // Group by level and category
    const byLevel = {};
    const byCategory = {};

    courses.forEach(c => {
      // Level grouping
      const level = c.level || 'Not specified';
      byLevel[level] = (byLevel[level] || 0) + 1;
      
      // Category grouping
      const category = c.category || 'Not specified';
      byCategory[category] = (byCategory[category] || 0) + 1;
    });

    res.json({
      success: true,
      stats: {
        total: totalCount,
        published: publishedCount,
        unpublished: totalCount - publishedCount
      },
      grouping: {
        byLevel,
        byCategory
      },
      courses: courses.map(c => ({
        title: c.title,
        level: c.level,
        category: c.category,
        isPublished: c.isPublished,
        students: c.studentsEnrolled,
        instructor: c.instructor?.name,
        price: c.price,
        coverImage: c.coverImage ? 'Yes' : 'No'
      })),
      message: `Total: ${totalCount} courses, ${publishedCount} published`
    });
  } catch (error) {
    console.error('❌ [LearnerFlow] Debug error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Force recommendations for specific level (for testing)
router.get('/test/level/:level', async (req, res) => {
  try {
    const { level } = req.params;
    
    console.log(`🧪 [LearnerFlow Test] Testing recommendations for level: ${level}`);
    
    // Get courses for this level
    const courses = await Course.find({ 
      isPublished: true,
      level: new RegExp(level, 'i')
    })
    .limit(12)
    .sort({ studentsEnrolled: -1 });
    
    const formattedCourses = courses.map(course => ({
      _id: course._id,
      title: course.title,
      description: course.description,
      shortDescription: course.shortDescription,
      level: course.level,
      category: course.category,
      price: course.price || 0,
      isFree: course.price === 0 || course.isFree,
      coverImage: course.coverImage,
      instructor: course.instructor,
      studentsEnrolled: course.studentsEnrolled || 0,
      rating: course.rating || 0,
      duration: course.duration || 'Self-paced',
      totalLessons: course.totalLessons || 0
    }));

    console.log(`🧪 [LearnerFlow Test] Found ${formattedCourses.length} courses for level ${level}`);

    res.json({
      success: true,
      level: level,
      recommendations: formattedCourses,
      count: formattedCourses.length,
      message: `Courses for ${level} level`
    });

  } catch (error) {
    console.error('❌ [LearnerFlow Test] Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Check database connection and course counts
router.get('/health-check', async (req, res) => {
  try {
    // Check database connection
    const dbState = mongoose.connection.readyState;
    const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    
    // Get course statistics
    const totalCourses = await Course.countDocuments({});
    const publishedCourses = await Course.countDocuments({ isPublished: true });
    const freeCourses = await Course.countDocuments({ 
      $or: [
        { price: 0 },
        { isFree: true }
      ],
      isPublished: true 
    });
    
    // Get recent courses
    const recentCourses = await Course.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(3)
      .select('title level category createdAt');
    
    res.json({
      success: true,
      database: {
        status: dbStates[dbState],
        readyState: dbState
      },
      statistics: {
        totalCourses,
        publishedCourses,
        freeCourses,
        unpublishedCourses: totalCourses - publishedCourses
      },
      recentCourses: recentCourses.map(c => ({
        title: c.title,
        level: c.level,
        category: c.category,
        createdAt: c.createdAt
      })),
      timestamp: new Date().toISOString(),
      message: `LearnerFlow API is healthy. ${publishedCourses} published courses available.`
    });
    
  } catch (error) {
    console.error('❌ [LearnerFlow] Health check error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'LearnerFlow API health check failed'
    });
  }
});

// Clear and rebuild recommendations cache (if using caching)
router.post('/:userId/refresh-recommendations', async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('🔄 [LearnerFlow] Refreshing recommendations for user:', userId);
    
    // In a real app, you might clear a cache here
    // For now, just return fresh recommendations
    
    // Redirect to recommendations endpoint
    // This is a simple implementation
    res.json({
      success: true,
      message: 'Recommendations refresh triggered',
      userId: userId,
      timestamp: new Date().toISOString(),
      nextStep: `GET /api/learner-flow/${userId}/recommendations`
    });
    
  } catch (error) {
    console.error('❌ [LearnerFlow] Refresh error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
