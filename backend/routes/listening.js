const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

const router = express.Router();

// Import models
const ListeningLesson = require('../models/ListeningLesson');
const Course = require('../models/Course');

// Auth middleware (simplified for testing)
const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    // For testing - allow all requests
    req.user = { _id: new mongoose.Types.ObjectId(), role: 'creator' };
    next();
  } catch (error) {
    req.user = { _id: new mongoose.Types.ObjectId(), role: 'creator' };
    next();
  }
};

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const audioDir = path.join(__dirname, '..', 'uploads', 'audio');
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }
    cb(null, audioDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `audio-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  }
});

// ==================== TEST ROUTES ====================
router.get('/ping', (req, res) => {
  console.log('🏓 Listening API is working!');
  res.json({ success: true, message: 'Listening API is working!' });
});

router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Listening API is ready!' });
});

// ==================== CREATE Listening Lesson ====================
router.post('/', auth, upload.single('audioFile'), async (req, res) => {
  try {
    console.log('========== 🎧 CREATE LISTENING REQUEST ==========');
    console.log('📝 Title:', req.body.title);
    console.log('📝 CourseId:', req.body.courseId);
    console.log('📁 File:', req.file?.filename);
    console.log('📁 File size:', req.file?.size);

    const { title, description, level, duration, transcript, questions, vocabulary, courseId, sectionId } = req.body;

    // Validation
    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }
    
    if (!courseId) {
      return res.status(400).json({ success: false, message: 'Course ID is required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Audio file is required' });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    console.log('✅ Course found:', course.title);

    // Parse JSON fields
    let parsedQuestions = [];
    let parsedVocabulary = [];
    
    try {
      if (questions) {
        parsedQuestions = typeof questions === 'string' ? JSON.parse(questions) : questions;
      }
      if (vocabulary) {
        parsedVocabulary = typeof vocabulary === 'string' ? JSON.parse(vocabulary) : vocabulary;
      }
    } catch (e) {
      console.log('⚠️ Parse error:', e.message);
    }

    // Create audio URL
    const audioUrl = `/uploads/audio/${req.file.filename}`;

    // Create lesson
    const newLesson = new ListeningLesson({
      title: title.trim(),
      description: description || '',
      level: level || 'intermediate',
      duration: parseInt(duration) || 0,
      audioUrl: audioUrl,
      transcript: transcript || '',
      vocabulary: parsedVocabulary,
      questions: parsedQuestions,
      courseId: new mongoose.Types.ObjectId(courseId),
      sectionId: sectionId || null,
      createdBy: req.user._id,
      isActive: true
    });

    const savedLesson = await newLesson.save();
    console.log('✅ Listening lesson saved with ID:', savedLesson._id);

    res.status(201).json({
      success: true,
      message: 'Listening lesson created successfully',
      lesson: savedLesson
    });

  } catch (error) {
    console.error('❌ Create listening lesson error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while creating lesson',
      error: error.message
    });
  }
});

// ==================== GET Listening Lessons by Course ====================
router.get('/course/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    console.log('📚 Fetching listening lessons for course:', courseId);
    
    const lessons = await ListeningLesson.find({ 
      courseId: courseId, 
      isActive: true 
    }).sort({ createdAt: 1 });
    
    console.log(`✅ Found ${lessons.length} lessons`);
    
    res.json({
      success: true,
      lessons: lessons,
      count: lessons.length
    });
  } catch (error) {
    console.error('❌ Get listening lessons error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== GET Single Listening Lesson ====================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('🎧 Fetching listening lesson:', id);
    
    const lesson = await ListeningLesson.findById(id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    res.json({ success: true, lesson: lesson });
  } catch (error) {
    console.error('❌ Get listening lesson error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== DELETE Listening Lesson ====================
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const lesson = await ListeningLesson.findById(id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    await ListeningLesson.findByIdAndDelete(id);
    console.log('✅ Deleted listening lesson:', id);
    
    res.json({ success: true, message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('❌ Delete listening lesson error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});
console.log('🎧 Listening routes file loaded successfully!');
module.exports = router;