const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Import models for migration
const Course = require('./models/Course');
const User = require('./models/User');

// ========== MIDDLEWARE SETUP ==========
// app.use(cors({
//   origin: 'http://localhost:3000',
  
//   credentials: true,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
// }));

app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://englishapp-frontend-2rul.onrender.com', // we'll get this URL later
    /\.vercel\.app$/                          // allows any vercel preview URL
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ========== STATIC FILES ==========
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ========== ROUTES ==========
// Health check routes
app.get("/", (req, res) => {
  res.json({ 
    message: "🚀 English App Backend Running!",
    status: "OK",
    timestamp: new Date().toISOString()
  });
});

app.get("/health", (req, res) => {
  res.json({ 
    status: "healthy",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString()
  });
});

// MOUNT AUTH ROUTES
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Mount other routes
const courseRoutes = require('./routes/courseRoutes');
const youtubeRoutes = require('./routes/youtubeRoutes');
const vocabularyRoutes = require('./routes/vocabulary');
const enrollmentRoutes = require('./routes/enroll');

app.use('/api/courses', courseRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/vocabulary', vocabularyRoutes);
app.use('/api/enrollment', enrollmentRoutes);

const answerRoutes = require('./routes/answers');
const learnerRoutes = require('./routes/learners');
const profileRoutes = require('./routes/profile');
const settingsRoutes = require('./routes/settings');
const communityRoutes = require('./routes/community');
const certificatesRoutes = require('./routes/certificates');
const progressRoutes = require('./routes/progress');
const learnerFlowRoutes = require('./routes/learnerFlow');
const flowStatusRoutes = require('./routes/flowStatus');
const listeningRoutes = require('./routes/listening');

app.use('/api/answers', answerRoutes);
app.use('/api/learners', learnerRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/certificates', certificatesRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/learner-flow', learnerFlowRoutes);
app.use('/api/flow-status', flowStatusRoutes);
app.use('/api/listening', listeningRoutes);
app.use('/api/writing', courseRoutes); 

console.log('✅ LearnerFlow API routes loaded');
console.log('✅ FlowStatus API routes loaded');
console.log('✅ Listening API routes loaded');

// Test route for checking all routes
app.get('/api/check-all-routes', (req, res) => {
  res.json({
    success: true,
    routes: {
      auth: '/api/auth/*',
      answers: '/api/answers/*',
      learners: '/api/learners/*',
      profile: '/api/profile/*',
      settings: '/api/settings/*',
      progress: '/api/progress/*',
      certificates: '/api/certificates/*',
      learnerFlow: '/api/learner-flow/*',
      flowStatus: '/api/flow-status/*',
      courses: '/api/courses/*',
      enrollment: '/api/enrollment/*'
    },
    timestamp: new Date().toISOString()
  });
});

// Test route
app.get("/api/test", (req, res) => {
  res.json({ 
    success: true, 
    message: "API is working!",
    timestamp: new Date().toISOString()
  });
});

// Test auth routes specifically
app.get("/api/auth/test", (req, res) => {
  res.json({ 
    success: true, 
    message: "Auth routes are working!",
    timestamp: new Date().toISOString()
  });
});

// ========== MIGRATION: Fix old courses without createdBy ==========
async function migrateOldCourses() {
  try {
    console.log("🟡 Checking for courses without 'createdBy' field...");
    
    // Find courses that don't have createdBy field
    const coursesWithoutCreator = await Course.find({ 
      $or: [
        { createdBy: { $exists: false } },
        { createdBy: null }
      ]
    });
    
    if (coursesWithoutCreator.length === 0) {
      console.log("✅ All courses have 'createdBy' field. No migration needed.");
      return;
    }
    
    console.log(`📊 Found ${coursesWithoutCreator.length} courses without 'createdBy' field`);
    
    // Find the first creator user
    const firstCreator = await User.findOne({ role: 'creator' });
    
    if (!firstCreator) {
      console.log("⚠️ No creator user found in database. Creating a default creator...");
      
      // Create a default creator if none exists
      const bcrypt = require('bcryptjs');
      const defaultCreator = new User({
        name: "Default Creator",
        email: "creator@englishapp.com",
        password: await bcrypt.hash("default123", 10),
        role: "creator",
        emailVerified: true
      });
      
      await defaultCreator.save();
      console.log("✅ Default creator created with ID:", defaultCreator._id);
      
      // Update all courses with default creator
      const result = await Course.updateMany(
        { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
        { $set: { createdBy: defaultCreator._id } }
      );
      
      console.log(`✅ Migration complete: ${result.modifiedCount} courses updated with default creator`);
    } else {
      console.log(`👤 Found creator: ${firstCreator.name} (${firstCreator._id})`);
      
      // Update all courses with this creator
      const result = await Course.updateMany(
        { $or: [{ createdBy: { $exists: false } }, { createdBy: null }] },
        { $set: { createdBy: firstCreator._id } }
      );
      
      console.log(`✅ Migration complete: ${result.modifiedCount} courses updated with creator: ${firstCreator.name}`);
    }
    
  } catch (error) {
    console.error("❌ Migration error:", error.message);
  }
}

// ========== ERROR HANDLING ==========
app.use((req, res) => {
  console.log('❌ Route not found:', req.method, req.originalUrl);
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((error, req, res, next) => {
  console.error("🚨 Server Error:", error);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: error.message
  });
});

// ========== DATABASE & SERVER START ==========
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/englishapp";

// mongoose.connect(MONGO_URI, { 
//   useNewUrlParser: true, 
//   useUnifiedTopology: true 
// })
mongoose.connect(MONGO_URI)

.then(() => {
  console.log("✅ MongoDB connected successfully!");
  startServer();
})
.catch((err) => {
  console.error("❌ MongoDB connection error:", err);
  startServer();
});
// DEBUG ROUTE - Check token validity
app.get("/api/debug/check-token", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.json({ 
        success: false, 
        message: "No token provided",
        hasToken: false 
      });
    }
    
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId || decoded.id);
    
    if (!user) {
      return res.json({ 
        success: false, 
        message: "User not found",
        decoded: decoded 
      });
    }
    
    res.json({
      success: true,
      message: "Token is valid",
      userId: user._id,
      userEmail: user.email,
      userRole: user.role,
      decoded: decoded
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message,
      error: error.toString()
    });
  }
});


function startServer() {
  // Run migration after database is connected
  migrateOldCourses().then(() => {
    app.listen(PORT, () => {
      console.log(`\n=========================================`);
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🔗 Frontend: http://localhost:3000`);
      console.log(`✅ CORS enabled for: http://localhost:3000`);
      console.log(`⏰ Started at: ${new Date().toISOString()}`);
      console.log(`=========================================\n`);
    });
  });
}













