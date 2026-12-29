const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Configure multer for multiple file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }
});

const multiUpload = upload.any();

// Middleware for checking creator role
const isCreator = (req, res, next) => {
  if (req.user.role !== 'creator') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only creators can perform this action.'
    });
  }
  next();
};

// Test routes
router.get("/test", (req, res) => {
  res.json({ 
    success: true,
    message: "Course routes are working!",
    timestamp: new Date().toISOString()
  });
});

router.get("/test-cors", (req, res) => {
  console.log("✅ CORS test route hit successfully!");
  res.json({
    success: true,
    message: "CORS is working!",
    timestamp: new Date().toISOString()
  });
});

// Get all published courses (public)
router.get("/", async (req, res) => {
  try {
    console.log("🟡 Fetching all published courses from database...");
    const courses = await Course.find({ isPublished: true }).sort({ createdAt: -1 });
    console.log(`✅ Found ${courses.length} published courses`);
    res.json({
      success: true,
      message: "Courses fetched successfully",
      courses: courses,
      total: courses.length
    });
  } catch (error) {
    console.error("❌ Get courses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching courses",
      error: error.message
    });
  }
});

// Get all courses for creator dashboard
router.get("/creator/all-courses", async (req, res) => {
  try {
    console.log("🟡 Fetching all courses for dashboard...");
    const userId = req.query.userId;
    const allCourses = await Course.find({}).sort({ createdAt: -1 });
    
    const coursesWithOwnership = allCourses.map(course => {
      const courseObj = course.toObject();
      courseObj.isOwner = userId ? (course.createdBy && course.createdBy.toString() === userId) : false;
      return courseObj;
    });

    res.json({
      success: true,
      courses: coursesWithOwnership,
      total: coursesWithOwnership.length,
      userId: userId,
      userRole: 'creator'
    });
  } catch (error) {
    console.error("❌ Get all courses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching courses",
      error: error.message
    });
  }
});

// Get instructor courses
router.get("/instructor/my-courses", auth, isCreator, async (req, res) => {
  try {
    console.log("🟡 Fetching instructor courses for user:", req.user._id);
    const courses = await Course.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    
    const stats = {
      totalCourses: courses.length,
      totalStudents: courses.reduce((sum, course) => sum + (course.studentsEnrolled || 0), 0),
      totalRevenue: courses.reduce((sum, course) => sum + ((course.price || 0) * (course.studentsEnrolled || 0)), 0),
      averageRating: courses.length > 0 ? courses.reduce((sum, course) => sum + (course.rating || 0), 0) / courses.length : 0,
      publishedCourses: courses.filter(course => course.isPublished).length,
      draftCourses: courses.filter(course => !course.isPublished).length
    };

    res.json({
      success: true,
      courses: courses,
      stats: stats
    });
  } catch (error) {
    console.error("❌ Get instructor courses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching instructor courses",
      error: error.message
    });
  }
});

// Create new course
router.post("/", auth, isCreator, multiUpload, async (req, res) => {
  try {
    console.log("========== 🟡 COURSE CREATION STARTED ==========");
    console.log("👤 Creator ID:", req.user._id);
    console.log("👤 Creator Name:", req.user.name);
    console.log("📦 Body fields:", Object.keys(req.body));
    console.log("📁 Files received:", req.files ? req.files.length : 0);

    const { 
      title, 
      description, 
      price, 
      category, 
      level, 
      duration,
      whatYouWillLearn, 
      requirements,
      targetAudience,
      shortDescription,
      youtubeUrls,
      sections,
      listeningLessons,
      youtubePlaylists
    } = req.body;

    // Basic validation
    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required"
      });
    }

    // Process files - create map of uploaded file URLs by fieldname
    let coverImage = null;
    const uploadedFiles = {};

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileUrl = `/uploads/${file.filename}`;
        
        // Store cover image separately
        if (file.fieldname === 'coverImage') {
          coverImage = fileUrl;
        }
        
        // Store other files by their fieldname
        if (!uploadedFiles[file.fieldname]) {
          uploadedFiles[file.fieldname] = [];
        }
        uploadedFiles[file.fieldname].push(fileUrl);
        
        console.log(`📁 File uploaded: ${file.fieldname} -> ${fileUrl}`);
      }
    }

    // Parse sections
    let sectionsArray = [];
    if (sections) {
      try {
        sectionsArray = typeof sections === 'string' ? JSON.parse(sections) : sections;
        console.log(`📚 Parsed ${sectionsArray.length} sections`);
      } catch (e) {
        console.log("Error parsing sections:", e.message);
        sectionsArray = [];
      }
    }

    // ========== PROCESS SECTION FILES AND ADD URLS ==========
    if (sectionsArray.length > 0) {
      sectionsArray = sectionsArray.map((section, sectionIdx) => {
        // Process videos - get URLs from uploaded files
        if (section.videos && section.videos.length > 0) {
          section.videos = section.videos.map((video, idx) => {
            const videoFieldName = `section_${sectionIdx}_videos`;
            const videoUrl = uploadedFiles[videoFieldName]?.[idx] || '';
            return {
              title: video.title || `Video ${idx + 1}`,
              videoUrl: videoUrl,
              fileSize: video.fileSize || '',
              order: idx,
              duration: video.duration || '',
              isPreview: false
            };
          });
        }
        
        // Process audios
        if (section.audios && section.audios.length > 0) {
          section.audios = section.audios.map((audio, idx) => {
            const audioFieldName = `section_${sectionIdx}_audios`;
            const audioUrl = uploadedFiles[audioFieldName]?.[idx] || '';
            return {
              title: audio.title || `Audio ${idx + 1}`,
              audioUrl: audioUrl,
              fileSize: audio.fileSize || '',
              order: idx,
              duration: audio.duration || ''
            };
          });
        }
        
        // Process pdfs
        if (section.pdfs && section.pdfs.length > 0) {
          section.pdfs = section.pdfs.map((pdf, idx) => {
            const pdfFieldName = `section_${sectionIdx}_pdfs`;
            const pdfUrl = uploadedFiles[pdfFieldName]?.[idx] || '';
            return {
              title: pdf.title || `PDF ${idx + 1}`,
              pdfUrl: pdfUrl,
              fileSize: pdf.fileSize || '',
              order: idx,
              pageCount: 0
            };
          });
        }
        
        // Process slides
        if (section.slides && section.slides.length > 0) {
          section.slides = section.slides.map((slide, idx) => {
            const slideFieldName = `section_${sectionIdx}_slides`;
            const slideUrl = uploadedFiles[slideFieldName]?.[idx] || '';
            return {
              title: slide.title || `Slide ${idx + 1}`,
              slideUrl: slideUrl,
              fileSize: slide.fileSize || '',
              order: idx,
              slideCount: 0
            };
          });
        }


  // پردازش writing exercises
  if (section.writingExercises && Array.isArray(section.writingExercises)) {
    console.log(`✍️ Processing ${section.writingExercises.length} writing exercises for section ${sectionIdx}`);
    
    section.writingExercises = section.writingExercises.map((exercise, exerciseIdx) => {
      // استفاده از sectionIdx به جای sectionIndex
      const currentSectionIndex = sectionIdx;  // ✅ مهم: تعریف متغیر محلی
      
      return {
        // فیلدهای اصلی
        title: exercise.title || `Exercise ${exerciseIdx + 1}`,
        prompt: exercise.prompt || 'No prompt provided',
        wordLimit: exercise.wordLimit || 200,
        hints: Array.isArray(exercise.hints) ? exercise.hints : [],
        difficulty: exercise.difficulty || 'medium',
        duration: exercise.duration || 30,
        focus: exercise.focus || '',
        listeningContent: exercise.listeningContent || '',
        audioUrl: exercise.audioUrl || '',
        vocabulary: Array.isArray(exercise.vocabulary) ? exercise.vocabulary : [],
        keyPoints: Array.isArray(exercise.keyPoints) ? exercise.keyPoints : [],
        order: exercise.order || exerciseIdx,
        sectionTitle: exercise.sectionTitle || section.title || '',
        sectionIdx: currentSectionIndex,  // ✅ استفاده از متغیر محلی
        isActive: exercise.isActive !== undefined ? exercise.isActive : true,
        
        // فیلدهای آموزشی جدید
        learningObjective: exercise.learningObjective || '',
        warmUpQuestion: exercise.warmUpQuestion || '',
        textType: exercise.textType || 'Essay',
        level: exercise.level || 'B1',
        modelText: exercise.modelText || '',
        modelAnalysis: exercise.modelAnalysis || '',
        teacherModelAnswer: exercise.teacherModelAnswer || '',
        usefulVocabulary: Array.isArray(exercise.usefulVocabulary) ? exercise.usefulVocabulary : [],
        structureTemplate: exercise.structureTemplate || '',
        controlledPractice: exercise.controlledPractice || '',
        selfChecklist: Array.isArray(exercise.selfChecklist) ? exercise.selfChecklist : [],
        commonMistakes: Array.isArray(exercise.commonMistakes) ? exercise.commonMistakes : [],
        homeworkTask: exercise.homeworkTask || '',
        resources: Array.isArray(exercise.resources) ? exercise.resources : [],
        
        // فیلدهای آماری
        completed: exercise.completed || false,
        bestScore: exercise.bestScore || 0,
        attempts: exercise.attempts || 0
      };
    });
  }
  

        // ========== PROCESS SPEAKING TOPICS ==========
        if (section.speakingTopics && section.speakingTopics.length > 0) {
          section.speakingTopics = section.speakingTopics.map((topic, idx) => {
            return {
              title: topic.title || `Speaking Topic ${idx + 1}`,
              question: topic.question || '',
              duration: topic.duration || 120,
              prompt: topic.prompt || '',
              vocabulary: topic.vocabulary || [],
              tips: topic.tips || [],
              level: topic.level || 'beginner',
              order: idx
            };
          });
          console.log(`🎤 Section ${sectionIdx}: ${section.speakingTopics.length} speaking topics processed`);
        }

        // ========== PROCESS GRAMMAR LESSONS ==========
        if (section.grammarLessons && section.grammarLessons.length > 0) {
          section.grammarLessons = section.grammarLessons.map((lesson, idx) => {
            return {
              title: lesson.title || `Grammar Lesson ${idx + 1}`,
              slug: lesson.slug || `grammar-lesson-${Date.now()}-${idx}`,
              description: lesson.description || '',
              level: lesson.level || 'A1',
              order: idx,
              estimatedDuration: lesson.estimatedDuration || 15,
              isActive: true,
              sections: lesson.sections || []
            };
          });
          console.log(`📚 Section ${sectionIdx}: ${section.grammarLessons.length} grammar lessons processed`);
        }

        // ========== PROCESS READING LESSONS ==========
        if (section.readingLessons && section.readingLessons.length > 0) {
          section.readingLessons = section.readingLessons.map((lesson, idx) => {
            return {
              title: lesson.title || `Reading Lesson ${idx + 1}`,
              slug: lesson.slug || `reading-lesson-${Date.now()}-${idx}`,
              content: lesson.content || '',
              translation: lesson.translation || '',
              level: lesson.level || 'A2',
              category: lesson.category || '',
              estimatedReadTime: lesson.estimatedReadTime || 10,
              wordCount: lesson.wordCount || 0,
              tags: lesson.tags || [],
              audioUrl: lesson.audioUrl || '',
              vocabulary: lesson.vocabulary || [],
              questions: lesson.questions || [],
              order: idx,
              isActive: true
            };
          });
          console.log(`📖 Section ${sectionIdx}: ${section.readingLessons.length} reading lessons processed`);
        }
        
        return section;
      });
    }

    // Parse listening lessons
    let listeningLessonsData = [];
    if (listeningLessons) {
      try {
        listeningLessonsData = typeof listeningLessons === 'string' ? JSON.parse(listeningLessons) : listeningLessons;
        console.log(`🎧 Received ${listeningLessonsData.length} listening lessons`);
        
        // Log each listening lesson for debugging
        listeningLessonsData.forEach((lesson, idx) => {
          console.log(`  Lesson ${idx}: "${lesson.title}" - has audio: ${!!lesson.audioFile}`);
        });
      } catch (e) {
        console.log("Error parsing listeningLessons:", e.message);
      }
    }

    // Process listening audio files - assign URLs from uploaded files
    listeningLessonsData = listeningLessonsData.map((lesson, idx) => {
      const audioFieldName = `listeningAudio_${idx}`;
      const audioUrl = uploadedFiles[audioFieldName]?.[0] || lesson.audioUrl || '';
      
      console.log(`🎧 Lesson ${idx} "${lesson.title}" audio URL:`, audioUrl || 'NOT FOUND');
      
      return {
        ...lesson,
        title: lesson.title || `Listening Lesson ${idx + 1}`,
        description: lesson.description || '',
        level: lesson.level || 'intermediate',
        duration: lesson.duration || 0,
        audioUrl: audioUrl,
        transcript: lesson.transcript || '',
        vocabulary: lesson.vocabulary || [],
        questions: lesson.questions || [],
        order: idx,
        isActive: true
      };
    });

    // ========== ADD LISTENING LESSONS TO FIRST SECTION ==========
    if (listeningLessonsData.length > 0 && sectionsArray.length > 0) {
      // Make sure listeningLessons array exists in the first section
      if (!sectionsArray[0].listeningLessons) {
        sectionsArray[0].listeningLessons = [];
      }
      
      // Add all listening lessons to the first section
      sectionsArray[0].listeningLessons = listeningLessonsData;
      console.log(`✅ Added ${listeningLessonsData.length} listening lessons to section 0`);
    } else if (listeningLessonsData.length > 0 && sectionsArray.length === 0) {
      // If no sections exist, create a default section
      console.log("📚 No sections found, creating default section for listening lessons");
      sectionsArray.push({
        title: "Listening Lessons",
        description: "Listening comprehension lessons",
        sectionType: "listening",
        order: 0,
        videos: [],
        audios: [],
        pdfs: [],
        slides: [],
        vocabularies: [],
        speakingTopics: [],
        writingExercises: [],
        grammarLessons: [],
        readingLessons: [],
        listeningLessons: listeningLessonsData
      });
      console.log(`✅ Created default section with ${listeningLessonsData.length} listening lessons`);
    }

    // Parse youtubePlaylists
    let youtubePlaylistsData = [];
    if (youtubePlaylists) {
      try {
        youtubePlaylistsData = typeof youtubePlaylists === 'string' ? JSON.parse(youtubePlaylists) : youtubePlaylists;
        console.log(`📺 Received ${youtubePlaylistsData.length} youtube playlists`);
      } catch (e) {
        console.log("Error parsing youtubePlaylists:", e.message);
      }
    }

    // Parse JSON fields helper
    const parseJSONField = (field, defaultValue = []) => {
      try {
        if (!field) return defaultValue;
        if (typeof field === 'string' && field.trim()) {
          const parsed = JSON.parse(field);
          return Array.isArray(parsed) ? parsed : defaultValue;
        }
        return Array.isArray(field) ? field : defaultValue;
      } catch (error) {
        return defaultValue;
      }
    };

    // ========== CREATE courseData ==========
    const courseData = {
      title: title?.trim() || 'Untitled Course',
      description: description?.trim() || 'No description',
      shortDescription: shortDescription || description?.substring(0, 150) || 'Short description',
      price: parseFloat(price) || 0,
      category: category || 'English',
      level: level || 'beginner',
      duration: duration || "40 hours",
      createdBy: req.user._id,
      instructor: {
        _id: req.user._id,
        name: req.user.name || 'Instructor',
        email: req.user.email || 'instructor@example.com',
        avatar: req.user.profileImage || null
      },
      coverImage: coverImage || '/uploads/default-course.jpg',
      whatYouWillLearn: parseJSONField(whatYouWillLearn, []),
      requirements: parseJSONField(requirements, []),
      targetAudience: parseJSONField(targetAudience, []),
      youtubeUrls: parseJSONField(youtubeUrls, []),
      youtubePlaylists: youtubePlaylistsData,
      sections: sectionsArray,
      isPublished: false,
      studentsEnrolled: 0,
      rating: 0
    };

    console.log("✅ Course data prepared, creating new course...");
    console.log("📊 Sections count:", courseData.sections.length);
    if (courseData.sections.length > 0) {
      console.log("✍️ Writing exercises in section 0:", courseData.sections[0]?.writingExercises?.length || 0);
      console.log("🎤 Speaking topics in section 0:", courseData.sections[0]?.speakingTopics?.length || 0);
      console.log("📚 Grammar lessons in section 0:", courseData.sections[0]?.grammarLessons?.length || 0);
      console.log("📖 Reading lessons in section 0:", courseData.sections[0]?.readingLessons?.length || 0);
      console.log("🎧 Listening lessons in section 0:", courseData.sections[0]?.listeningLessons?.length || 0);
    }
    console.log("📺 YouTube playlists:", courseData.youtubePlaylists.length);

    // Create and save course
    const newCourse = new Course(courseData);
    const savedCourse = await newCourse.save();
    console.log("🎉 Course saved successfully with ID:", savedCourse._id);
    
    // ========== AFTER SAVING: Sync listening lessons to separate collection (optional) ==========
    if (listeningLessonsData.length > 0) {
      console.log('🎧 Attempting to sync listening lessons to separate collection...');
      
      // Try to import ListeningLesson model dynamically
      let ListeningLesson;
      try {
        ListeningLesson = require('../models/ListeningLesson');
        console.log('✅ ListeningLesson model loaded successfully');
      } catch (e) {
        console.log('⚠️ ListeningLesson model not found, skipping separate sync:', e.message);
      }
      
      if (ListeningLesson) {
        for (let i = 0; i < listeningLessonsData.length; i++) {
          const lesson = listeningLessonsData[i];
          try {
            // Check if lesson already exists
            const existingLesson = await ListeningLesson.findOne({ 
              title: lesson.title,
              courseId: savedCourse._id 
            });
            
            if (!existingLesson) {
              const listeningLesson = new ListeningLesson({
                title: lesson.title,
                description: lesson.description || '',
                level: lesson.level || 'intermediate',
                duration: lesson.duration || 0,
                audioUrl: lesson.audioUrl || '',
                transcript: lesson.transcript || '',
                vocabulary: lesson.vocabulary || [],
                questions: lesson.questions || [],
                courseId: savedCourse._id,
                sectionId: sectionsArray[0]?._id || null,
                order: i,
                isActive: true,
                createdBy: req.user._id
              });
              
              await listeningLesson.save();
              console.log(`  ✅ Synced listening lesson: "${lesson.title}" with audio: ${lesson.audioUrl || 'none'}`);
            } else {
              console.log(`  ⏭️ Lesson "${lesson.title}" already exists, skipping sync`);
            }
          } catch (err) {
            console.error(`  ❌ Failed to sync lesson "${lesson.title}":`, err.message);
          }
        }
      }
    }
    
    // Add to user's created courses
    await User.findByIdAndUpdate(req.user._id, {
      $push: { createdCourses: savedCourse._id }
    });
    
    console.log("🎉 Course creation completed successfully!");
    console.log("========== ✅ COURSE CREATION FINISHED ==========");

    res.status(201).json({
      success: true,
      message: "Course created successfully!",
      course: savedCourse,
      writingExercisesCount: sectionsArray.reduce((total, s) => total + (s.writingExercises?.length || 0), 0),
      speakingTopicsCount: sectionsArray.reduce((total, s) => total + (s.speakingTopics?.length || 0), 0),
      grammarLessonsCount: sectionsArray.reduce((total, s) => total + (s.grammarLessons?.length || 0), 0),
      readingLessonsCount: sectionsArray.reduce((total, s) => total + (s.readingLessons?.length || 0), 0),
      listeningLessonsCount: listeningLessonsData.length,
      audioFilesProcessed: listeningLessonsData.filter(l => l.audioUrl).length
    });

  } catch (error) {
    console.error("========== ❌ COURSE CREATION ERROR ==========");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    
    if (error.name === 'ValidationError') {
      console.error("Validation errors:", error.errors);
      return res.status(400).json({
        success: false,
        message: "Validation error",
        error: error.message,
        details: error.errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: "Server error while creating course",
      error: error.message
    });
  }
});

// Get single course by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }
    res.json({
      success: true,
      course: course
    });
  } catch (error) {
    console.error("❌ Get course error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching course",
      error: error.message
    });
  }
});


// Update course
// ========== FULL UPDATE COURSE (با تمام بخش‌ها) ==========
router.put("/:id", auth, isCreator, multiUpload, async (req, res) => {
  try {
    const { id } = req.params;
    console.log("🟡 FULL UPDATE COURSE STARTED for ID:", id);
    console.log("🟡 User ID:", req.user._id);
    
    // پیدا کردن دوره اصلی
    const existingCourse = await Course.findById(id);
    
    if (!existingCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }
    
    // بررسی اجازه دسترسی
    if (!existingCourse.createdBy || existingCourse.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to edit this course."
      });
    }
    
    console.log("✅ Creator authorized");
    console.log("📦 Files received:", req.files ? req.files.length : 0);
    console.log("📦 Body fields:", Object.keys(req.body));
    
    // ========== پردازش فایل‌های آپلود شده ==========
    const uploadedFiles = {};
    let coverImage = existingCourse.coverImage;
    
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileUrl = `/uploads/${file.filename}`;
        
        if (file.fieldname === 'coverImage') {
          coverImage = fileUrl;
        }
        
        if (!uploadedFiles[file.fieldname]) {
          uploadedFiles[file.fieldname] = [];
        }
        uploadedFiles[file.fieldname].push(fileUrl);
        
        console.log(`📁 File uploaded: ${file.fieldname} -> ${fileUrl}`);
      }
    }
    
    // ========== تابع کمکی برای parse کردن JSON ==========
    const parseJSONField = (field, defaultValue = []) => {
      if (!field) return defaultValue;
      if (typeof field === 'string' && field.trim()) {
        try {
          const parsed = JSON.parse(field);
          return Array.isArray(parsed) ? parsed : defaultValue;
        } catch (e) {
          return defaultValue;
        }
      }
      return Array.isArray(field) ? field : defaultValue;
    };
    
    // ========== پردازش Sections ==========
    let sectionsData = parseJSONField(req.body.sections, existingCourse.sections || []);
    
    if (sectionsData.length > 0 && req.files && req.files.length > 0) {
      // پردازش فایل‌های هر بخش
      sectionsData = sectionsData.map((section, sectionIdx) => {
        // Videos
        if (section.videos && section.videos.length > 0) {
          const videoFieldName = `section_${sectionIdx}_videos`;
          if (uploadedFiles[videoFieldName]) {
            section.videos = section.videos.map((video, idx) => ({
              ...video,
              videoUrl: uploadedFiles[videoFieldName][idx] || video.videoUrl || ''
            }));
          }
        }
        
        // Audios
        if (section.audios && section.audios.length > 0) {
          const audioFieldName = `section_${sectionIdx}_audios`;
          if (uploadedFiles[audioFieldName]) {
            section.audios = section.audios.map((audio, idx) => ({
              ...audio,
              audioUrl: uploadedFiles[audioFieldName][idx] || audio.audioUrl || ''
            }));
          }
        }
        
        // PDFs
        if (section.pdfs && section.pdfs.length > 0) {
          const pdfFieldName = `section_${sectionIdx}_pdfs`;
          if (uploadedFiles[pdfFieldName]) {
            section.pdfs = section.pdfs.map((pdf, idx) => ({
              ...pdf,
              pdfUrl: uploadedFiles[pdfFieldName][idx] || pdf.pdfUrl || ''
            }));
          }
        }
        
        // Slides
        if (section.slides && section.slides.length > 0) {
          const slideFieldName = `section_${sectionIdx}_slides`;
          if (uploadedFiles[slideFieldName]) {
            section.slides = section.slides.map((slide, idx) => ({
              ...slide,
              slideUrl: uploadedFiles[slideFieldName][idx] || slide.slideUrl || ''
            }));
          }
        }
        
        return section;
      });
    }
    
    // ========== پردازش Listening Lessons ==========
    let listeningLessonsData = parseJSONField(req.body.listeningLessons, []);
    
    if (listeningLessonsData.length > 0) {
      listeningLessonsData = listeningLessonsData.map((lesson, idx) => {
        const audioFieldName = `listeningAudio_${idx}`;
        const audioUrl = uploadedFiles[audioFieldName]?.[0] || lesson.audioUrl || '';
        
        return {
          ...lesson,
          audioUrl: audioUrl
        };
      });
      
      // اضافه کردن به اولین بخش
      if (sectionsData.length > 0) {
        sectionsData[0].listeningLessons = listeningLessonsData;
      } else {
        sectionsData.push({
          title: "Listening Lessons",
          description: "Listening comprehension lessons",
          sectionType: "listening",
          order: 0,
          listeningLessons: listeningLessonsData
        });
      }
      console.log(`🎧 Updated ${listeningLessonsData.length} listening lessons`);
    }
    
    // ========== پردازش YouTube Playlists ==========
    let youtubePlaylistsData = parseJSONField(req.body.youtubePlaylists, existingCourse.youtubePlaylists || []);
    
    // ========== ساخت updateData ==========
    const updateData = {
      // Basic info
      title: req.body.title || existingCourse.title,
      description: req.body.description || existingCourse.description,
      shortDescription: req.body.shortDescription || existingCourse.shortDescription,
      price: req.body.price !== undefined ? parseFloat(req.body.price) : existingCourse.price,
      category: req.body.category || existingCourse.category,
      level: req.body.level || existingCourse.level,
      duration: req.body.duration || existingCourse.duration,
      coverImage: coverImage,
      
      // Arrays
      whatYouWillLearn: parseJSONField(req.body.whatYouWillLearn, existingCourse.whatYouWillLearn || []),
      requirements: parseJSONField(req.body.requirements, existingCourse.requirements || []),
      targetAudience: parseJSONField(req.body.targetAudience, existingCourse.targetAudience || []),
      youtubeUrls: parseJSONField(req.body.youtubeUrls, existingCourse.youtubeUrls || []),
      youtubePlaylists: youtubePlaylistsData,
      
      // Sections (با تمام محتوا)
      sections: sectionsData,
      
      // Update timestamps
      updatedAt: new Date()
    };
    
    // به‌روزرسانی در دیتابیس
    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    
    console.log("✅ Course fully updated with ID:", updatedCourse._id);
    console.log("📊 Sections count:", updatedCourse.sections?.length || 0);
    console.log("🎧 Listening lessons:", listeningLessonsData.length);
    
    res.json({
      success: true,
      message: "Course updated successfully! All sections and lessons have been saved.",
      course: updatedCourse,
      updatedFields: {
        basicInfo: true,
        sections: updatedCourse.sections?.length || 0,
        listeningLessons: listeningLessonsData.length,
        writingExercises: sectionsData.reduce((sum, s) => sum + (s.writingExercises?.length || 0), 0),
        speakingTopics: sectionsData.reduce((sum, s) => sum + (s.speakingTopics?.length || 0), 0),
        grammarLessons: sectionsData.reduce((sum, s) => sum + (s.grammarLessons?.length || 0), 0),
        readingLessons: sectionsData.reduce((sum, s) => sum + (s.readingLessons?.length || 0), 0)
      }
    });
    
  } catch (error) {
    console.error("❌ FULL UPDATE COURSE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating course",
      error: error.message
    });
  }
});

// Delete course
router.delete("/:id", auth, isCreator, async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }
    
    if (!course.createdBy || course.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to delete this course."
      });
    }
    
    await Course.findByIdAndDelete(id);
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { createdCourses: id }
    });

    res.json({
      success: true,
      message: "Course deleted successfully",
      courseId: id
    });
  } catch (error) {
    console.error("❌ Delete course error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting course",
      error: error.message
    });
  }
});

// Publish/Unpublish course
router.patch("/:id/publish", auth, isCreator, async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;
    
    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }
    
    if (!course.createdBy || course.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to publish/unpublish this course."
      });
    }
    
    const updatedCourse = await Course.findByIdAndUpdate(
      id,
      { isPublished: isPublished },
      { new: true }
    );
    
    res.json({
      success: true,
      message: `Course ${isPublished ? 'published' : 'unpublished'} successfully`,
      course: updatedCourse
    });
  } catch (error) {
    console.error("❌ Publish course error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating course status",
      error: error.message
    });
  }
});

// Course enrollment endpoint
router.post("/:id/enroll", async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    if (!course.learners) {
      course.learners = [];
    }

    const isAlreadyEnrolled = course.learners.some(learner => 
      learner.user === userId || learner.user?._id === userId
    );

    if (!isAlreadyEnrolled) {
      course.learners.push({
        user: userId,
        enrolledAt: new Date()
      });
    }

    course.studentsEnrolled = course.learners.length;
    await course.save();
    
    res.json({
      success: true,
      message: "Successfully enrolled in course!",
      courseId: id,
      enrollmentDate: new Date().toISOString()
    });
  } catch (error) {
    console.error("❌ Enrollment error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during enrollment",
      error: error.message
    });
  }
});

// Get enrolled courses for a user
router.get('/enrolled/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const courseIds = user.enrolledCourses?.map(enrollment => enrollment.courseId) || [];
    const courses = await Course.find({ _id: { $in: courseIds } });
    
    const enrolledCourses = courses.map(course => {
      const enrollment = user.enrolledCourses?.find(e => e.courseId?.toString() === course._id.toString());
      return {
        ...course.toObject(),
        enrollmentId: enrollment?._id,
        progress: enrollment?.progress || 0,
        completed: enrollment?.completed || false,
        enrolledAt: enrollment?.enrolledAt
      };
    });

    res.json({
      success: true,
      courses: enrolledCourses,
      total: enrolledCourses.length
    });
  } catch (error) {
    console.error('❌ Error fetching enrolled courses:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrolled courses',
      error: error.message
    });
  }
});

// ========== WRITING EXERCISE APIs ==========


// ✅ مسیر دریافت پیشرفت نوشتاری
router.get('/writing/progress/:courseId/:exerciseId', auth, async (req, res) => {
    try {
        const { courseId, exerciseId } = req.params;
        const userId = req.user._id;
        
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        
        const progress = course.writingProgress?.find(
            p => p.studentId === userId.toString() && p.exerciseId === exerciseId
        );
        
        res.json({ 
            success: true, 
            progress: progress ? {
                attempts: progress.attempts,
                bestScore: progress.bestScore,
                completed: progress.completed,
                submissions: progress.submissions,
                startedAt: progress.startedAt,
                completedAt: progress.completedAt
            } : null 
        });
    } catch (error) {
        console.error('❌ Error fetching progress:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});


// GET all writing progress for a student
router.get('/writing/all-progress/:courseId', auth, async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    const allProgress = course.writingProgress?.filter(
      p => p.studentId === userId.toString()
    ).map(p => ({
      exerciseId: p.exerciseId,
      exerciseTitle: p.exerciseTitle,
      attempts: p.attempts,
      bestScore: p.bestScore,
      completed: p.completed,
      lastAttempt: p.lastAttempt
    })) || [];
    
    res.json({ success: true, progress: allProgress });
  } catch (error) {
    console.error('❌ Error fetching all progress:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});


router.get('/writing/exercises/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    const writingExercises = [];
    if (course.sections && Array.isArray(course.sections)) {
      for (let sectionIdx = 0; sectionIdx < course.sections.length; sectionIdx++) {
        const section = course.sections[sectionIdx];
        if (section.writingExercises && Array.isArray(section.writingExercises)) {
          for (let exIdx = 0; exIdx < section.writingExercises.length; exIdx++) {
            const exercise = section.writingExercises[exIdx];
            writingExercises.push({
              _id: exercise._id,
              id: exercise._id,
              title: exercise.title || `Writing Exercise ${exIdx + 1}`,
              prompt: exercise.prompt || '',
              wordLimit: exercise.wordLimit || 200,
              hints: exercise.hints || [],
              difficulty: exercise.difficulty || 'medium',
              duration: exercise.duration || 30,
              level: exercise.level || 'B1',
              sectionTitle: section.title || `Section ${sectionIdx + 1}`,
              order: exercise.order || exIdx,
              createdAt: exercise.createdAt
            });
          }
        }
      }
    }
    
    res.json({ success: true, exercises: writingExercises, count: writingExercises.length });
  } catch (error) {
    console.error('❌ Error fetching writing exercises:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/writing/submit', auth, async (req, res) => {
  try {
    const { courseId, exerciseId, submission, wordCount } = req.body;
    const userId = req.user._id;
    
    console.log('📝 Writing submission received:', { courseId, exerciseId, userId });
    
    if (!courseId || !exerciseId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Course ID and Exercise ID are required' 
      });
    }
    
    if (!submission || submission.trim().length < 30) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please write at least 30 characters before submitting.' 
      });
    }
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    // پیدا کردن exercise
    let foundExercise = null;
    if (course.sections && course.sections.length > 0) {
      for (const section of course.sections) {
        if (section.writingExercises && section.writingExercises.length > 0) {
          foundExercise = section.writingExercises.find(
            ex => ex._id.toString() === exerciseId
          );
          if (foundExercise) break;
        }
      }
    }
    
    if (!foundExercise) {
      return res.status(404).json({ 
        success: false, 
        message: 'Writing exercise not found in this course' 
      });
    }
    
    // ========== محاسبه صحیح جملات (نادیده گرفتن نقطه‌های داخل اختصارات) ==========
    const text = submission;
    
    // حذف اختصارات رایج قبل از شمارش جملات
    let cleanText = text;
    const abbreviations = [
      'a.m.', 'p.m.', 'Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'Rev.', 'Hon.', 
      'St.', 'Ave.', 'Blvd.', 'Rd.', 'i.e.', 'e.g.', 'etc.', 'vs.', 'inc.', 'Jan.',
      'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'
    ];
    
    // موقتاً اختصارات را با نسخه بدون نقطه جایگزین کن
    abbreviations.forEach(abbr => {
      cleanText = cleanText.replace(new RegExp('\\' + abbr, 'g'), abbr.replace('.', '__DOT__'));
    });
    
    // حالا جملات را بر اساس نقطه، علامت سوال، تعجب تقسیم کن
    let rawSentences = cleanText.split(/[.!?]+/);
    
    // برگرداندن نقطه‌ها به اختصارات
    rawSentences = rawSentences.map(s => s.replace(/__DOT__/g, '.'));
    
    // حذف جملات خالی
    const sentences = rawSentences.filter(s => s.trim().length > 0);
    
    const wordCountActual = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const targetWordCount = foundExercise.wordLimit || 200;
    
    // ========== بررسی صحیح حروف بزرگ ==========
    let capitalErrors = 0;
    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (trimmed.length > 0 && !/^[A-Z]/.test(trimmed)) {
        capitalErrors++;
      }
    }
    
    // ========== بررسی صحیح نقطه‌گذاری انتهای جملات ==========
    let punctuationErrors = 0;
    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (trimmed.length > 0) {
        const lastChar = trimmed[trimmed.length - 1];
        if (lastChar !== '.' && lastChar !== '!' && lastChar !== '?') {
          punctuationErrors++;
        }
      }
    }
    
    // ========== محاسبه نمره ==========
    let score = 0;
    const strengths = [];
    const improvements = [];
    const suggestions = [];
    
    // نمره طول متن (حداکثر 40)
    const percentage = (wordCountActual / targetWordCount) * 100;
    if (percentage >= 90) {
      score += 40;
      strengths.push(`✓ Excellent length! ${wordCountActual}/${targetWordCount} words`);
    } else if (percentage >= 70) {
      score += 30;
      strengths.push(`✓ Good length! ${wordCountActual}/${targetWordCount} words`);
    } else if (percentage >= 50) {
      score += 20;
      improvements.push(`✗ Add more content (${wordCountActual}/${targetWordCount} words)`);
    } else {
      score += 10;
      improvements.push(`✗ Too short (${wordCountActual}/${targetWordCount} words). Add more details.`);
    }
    
    // نمره ساختار جملات (حداکثر 30)
    const expectedSentences = Math.max(3, Math.floor(targetWordCount / 40));
    if (sentences.length >= expectedSentences) {
      score += 30;
      strengths.push(`✓ Good paragraph structure with ${sentences.length} sentences`);
    } else if (sentences.length >= 3) {
      score += 20;
      strengths.push(`✓ You have ${sentences.length} sentences`);
    } else if (sentences.length >= 1) {
      score += 10;
      improvements.push(`✗ Add more sentences to develop your ideas`);
    }
    
    // نمره حروف بزرگ و نقطه‌گذاری (حداکثر 30)
    if (capitalErrors === 0 && punctuationErrors === 0) {
      score += 30;
      strengths.push("✓ Perfect capitalization and punctuation!");
    } else if (capitalErrors <= 1 && punctuationErrors <= 2) {
      score += 15;
      if (capitalErrors > 0) {
        improvements.push(`⚠️ ${capitalErrors} sentence(s) need capital letters at the start`);
      }
      if (punctuationErrors > 0) {
        improvements.push(`⚠️ ${punctuationErrors} sentence(s) need ending punctuation (. ! ?)`);
      }
    } else {
      improvements.push(`✗ Fix ${capitalErrors} capitalization and ${punctuationErrors} punctuation issues`);
      suggestions.push("💡 Start each sentence with a capital letter and end with a period.");
    }
    
    // پیشنهادات بر اساس نمره
    score = Math.min(100, Math.max(0, score));
    
    if (score >= 85) {
      suggestions.push("🏆 Excellent work! Your writing is very good!");
      suggestions.push("📚 Try using more advanced vocabulary next time.");
    } else if (score >= 70) {
      suggestions.push("🎉 Good job! Keep practicing to improve.");
      suggestions.push("📝 Read your text aloud to check for errors.");
    } else if (score >= 50) {
      suggestions.push("👍 Good effort! Focus on sentence structure.");
      suggestions.push("✏️ Always proofread before submitting.");
    } else {
      suggestions.push("💪 Don't give up! Writing improves with practice.");
      suggestions.push("📖 Read more English texts to improve your writing.");
      suggestions.push("👂 Listen to English audio to learn natural sentence patterns.");
    }
    
    // اضافه کردن hints به پیشنهادات
    if (foundExercise.hints && foundExercise.hints.length > 0) {
      suggestions.push(`💡 Hint: ${foundExercise.hints[0]}`);
    }
    
    const feedback = {
      score: score,
      wordCount: wordCountActual,
      targetWordCount: targetWordCount,
      sentenceCount: sentences.length,
      capitalErrors: capitalErrors,
      punctuationErrors: punctuationErrors,
      strengths: strengths.slice(0, 3),
      improvements: improvements.slice(0, 3),
      suggestions: suggestions.slice(0, 4),
      corrections: []
    };
    
    // ========== ذخیره در دیتابیس ==========
    if (!course.writingProgress) {
      course.writingProgress = [];
    }
    
    let writingProgress = null;
    for (let i = 0; i < course.writingProgress.length; i++) {
      if (course.writingProgress[i].studentId === userId.toString() && 
          course.writingProgress[i].exerciseId === exerciseId) {
        writingProgress = course.writingProgress[i];
        break;
      }
    }
    
    if (!writingProgress) {
      writingProgress = {
        studentId: userId.toString(),
        exerciseId: exerciseId,
        exerciseTitle: foundExercise.title || 'Writing Exercise',
        attempts: 0,
        bestScore: 0,
        completed: false,
        submissions: [],
        startedAt: new Date()
      };
      course.writingProgress.push(writingProgress);
    }
    
    const newSubmission = {
      id: Date.now().toString(),
      text: submission,
      wordCount: wordCountActual,
      sentenceCount: sentences.length,
      submittedAt: new Date(),
      attemptNumber: (writingProgress.attempts || 0) + 1,
      score: score,
      feedback: feedback
    };
    
    if (!writingProgress.submissions) {
      writingProgress.submissions = [];
    }
    
    writingProgress.submissions.push(newSubmission);
    writingProgress.attempts = (writingProgress.attempts || 0) + 1;
    writingProgress.lastAttempt = new Date();
    
    if (score > (writingProgress.bestScore || 0)) {
      writingProgress.bestScore = score;
    }
    
    if (score >= 70 || writingProgress.attempts >= 3) {
      writingProgress.completed = true;
      writingProgress.completedAt = new Date();
    }
    
    await course.save();
    
    console.log(`✅ Writing saved! Score: ${score}, Sentences: ${sentences.length}, WordCount: ${wordCountActual}`);
    
    res.json({ 
      success: true, 
      message: 'Writing submitted successfully!',
      feedback: feedback,
      attemptNumber: writingProgress.attempts,
      bestScore: writingProgress.bestScore || 0,
      completed: writingProgress.completed || false
    });
    
  } catch (error) {
    console.error('❌ Error saving writing submission:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server error while saving writing'
    });
  }
});

// ========== LANGUAGE TOOL API FOR REAL GRAMMAR CHECK ==========
const axios = require('axios');

// LanguageTool API (رایگان - بدون نیاز به API Key)
async function checkRealGrammar(text) {
    try {
        const response = await axios.post('https://api.languagetool.org/v2/check', 
            new URLSearchParams({
                text: text,
                language: 'en-US',
                enabledOnly: 'false',
                level: 'picky'
            }),
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                timeout: 15000
            }
        );
        
        return {
            success: true,
            matches: response.data.matches || []
        };
    } catch (error) {
        console.error('❌ LanguageTool API Error:', error.message);
        return { success: false, matches: [], error: error.message };
    }
}

// تابع تصحیح شمارش جملات (نادیده گرفتن اختصارات)
function countRealSentences(text) {
    const abbreviations = ['a.m', 'p.m', 'Mr', 'Mrs', 'Ms', 'Dr', 'Prof', 'St', 'Ave', 'Blvd', 'Rd', 'i.e', 'e.g', 'etc', 'vs', 'inc', 'Jan', 'Feb', 'Mar', 'Apr', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    let processedText = text;
    
    abbreviations.forEach(abbr => {
        const regex = new RegExp(`\\b${abbr}\\.`, 'gi');
        processedText = processedText.replace(regex, `${abbr}__DOT__`);
    });
    
    const sentences = processedText.split(/[.!?]+/);
    const realSentences = sentences.map(s => s.replace(/__DOT__/g, '.')).filter(s => s.trim().length > 0);
    
    return {
        count: realSentences.length,
        list: realSentences
    };
}

// ✅ مسیر کامل ارسال نوشته با LanguageTool
router.post('/writing/submit-real', auth, async (req, res) => {
    try {
        const { courseId, exerciseId, submission } = req.body;
        const userId = req.user._id;
        
        console.log('📝 Real grammar check submission received');
        console.log('  Course ID:', courseId);
        console.log('  Exercise ID:', exerciseId);
        console.log('  User ID:', userId);
        console.log('  Submission length:', submission?.length);
        
        if (!submission || submission.trim().length < 30) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please write at least 30 characters.' 
            });
        }
        
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        
        // پیدا کردن exercise
        let foundExercise = null;
        if (course.sections && course.sections.length > 0) {
            for (const section of course.sections) {
                if (section.writingExercises && section.writingExercises.length > 0) {
                    foundExercise = section.writingExercises.find(
                        ex => ex._id.toString() === exerciseId
                    );
                    if (foundExercise) break;
                }
            }
        }
        
        // بررسی گرامر با LanguageTool
        console.log('🔍 Checking grammar with LanguageTool API...');
        const grammarResult = await checkRealGrammar(submission);
        
        let grammarErrors = [];
        let spellingErrors = [];
        let punctuationErrors = [];
        let grammarScore = 100;
        
        if (grammarResult.success && grammarResult.matches) {
            for (const match of grammarResult.matches) {
                const ruleId = match.rule?.id || '';
                const error = {
                    message: match.message,
                    shortMessage: match.shortMessage || match.message,
                    replacements: match.replacements?.map(r => r.value) || [],
                    offset: match.offset,
                    length: match.length,
                    context: match.context?.text || '',
                    suggestion: match.replacements?.[0]?.value || null
                };
                
                if (ruleId.includes('SPELLING')) {
                    spellingErrors.push(error);
                } else if (ruleId.includes('PUNCTUATION') || ruleId.includes('CAPITAL')) {
                    punctuationErrors.push(error);
                } else {
                    grammarErrors.push(error);
                }
            }
            
            const totalErrors = grammarErrors.length + spellingErrors.length + punctuationErrors.length;
            grammarScore = Math.max(50, 100 - (totalErrors * 2));
            console.log(`  Found ${totalErrors} issues (Grammar: ${grammarErrors.length}, Spelling: ${spellingErrors.length}, Punctuation: ${punctuationErrors.length})`);
        }
        
        // محاسبه آمار
        const wordCount = submission.trim().split(/\s+/).filter(w => w.length > 0).length;
        const sentenceResult = countRealSentences(submission);
        const sentenceCount = sentenceResult.count;
        const targetWordCount = foundExercise?.wordLimit || 200;
        
        console.log(`  Word count: ${wordCount}, Sentence count: ${sentenceCount}`);
        
        // محاسبه نمره ساختاری
        let structureScore = 0;
        const wordPercentage = (wordCount / targetWordCount) * 100;
        
        if (wordPercentage >= 80) structureScore += 40;
        else if (wordPercentage >= 60) structureScore += 30;
        else if (wordPercentage >= 40) structureScore += 20;
        else structureScore += 10;
        
        const expectedSentences = Math.max(3, Math.floor(targetWordCount / 50));
        if (sentenceCount >= expectedSentences) {
            structureScore += 30;
        } else if (sentenceCount >= 3) {
            structureScore += 20;
        } else if (sentenceCount >= 1) {
            structureScore += 10;
        }
        
        // نمره نهایی
        const finalScore = Math.round((grammarScore * 0.7) + (structureScore * 0.3));
        
        // تولید بازخورد
        const strengths = [];
        const improvements = [];
        const suggestions = [];
        
        if (wordPercentage >= 60) {
            strengths.push(`📝 Good length: ${wordCount}/${targetWordCount} words (${Math.round(wordPercentage)}%)`);
        } else {
            improvements.push(`✗ Write more (${wordCount}/${targetWordCount} words). Add more details.`);
        }
        
        if (sentenceCount >= 4) {
            strengths.push(`💬 Good structure with ${sentenceCount} sentences`);
        } else if (sentenceCount >= 2) {
            strengths.push(`💬 You have ${sentenceCount} sentences`);
        } else {
            improvements.push(`✗ Add more sentences to develop your ideas (${sentenceCount}/4+)`);
        }
        
        if (grammarErrors.length === 0 && spellingErrors.length === 0 && punctuationErrors.length === 0) {
            strengths.push("✅ Perfect grammar and spelling! Excellent work!");
        } else if (grammarErrors.length + spellingErrors.length + punctuationErrors.length <= 3) {
            strengths.push(`✅ Only ${grammarErrors.length + spellingErrors.length + punctuationErrors.length} minor issues to fix`);
        } else {
            improvements.push(`✗ ${grammarErrors.length} grammar issue(s) to fix`);
            improvements.push(`✗ ${spellingErrors.length} spelling mistake(s)`);
        }
        
        suggestions.push("💪 Don't give up! Writing improves with practice.");
        suggestions.push("📖 Read your text aloud to catch errors.");
        
        if (finalScore >= 85) {
            suggestions.push("🏆 Excellent! Challenge yourself with more complex topics.");
        } else if (finalScore >= 70) {
            suggestions.push("🎉 Good job! Keep practicing daily to improve.");
        } else if (finalScore >= 50) {
            suggestions.push("📝 Review the grammar suggestions above and try again.");
        } else {
            suggestions.push("📚 Read more English texts to improve your writing.");
        }
        
        // ذخیره در دیتابیس
        if (!course.writingProgress) {
            course.writingProgress = [];
        }
        
        let writingProgress = course.writingProgress.find(
            p => p.studentId === userId.toString() && p.exerciseId === exerciseId
        );
        
        if (!writingProgress) {
            writingProgress = {
                studentId: userId.toString(),
                exerciseId: exerciseId,
                exerciseTitle: foundExercise?.title || 'Writing Exercise',
                attempts: 0,
                bestScore: 0,
                completed: false,
                submissions: [],
                startedAt: new Date()
            };
            course.writingProgress.push(writingProgress);
        }
        
        const newSubmission = {
            id: Date.now().toString(),
            text: submission,
            wordCount: wordCount,
            sentenceCount: sentenceCount,
            submittedAt: new Date(),
            attemptNumber: writingProgress.attempts + 1,
            score: finalScore,
            grammarIssues: grammarErrors.length + spellingErrors.length + punctuationErrors.length
        };
        
        writingProgress.submissions.push(newSubmission);
        writingProgress.attempts += 1;
        writingProgress.lastAttempt = new Date();
        
        if (finalScore > (writingProgress.bestScore || 0)) {
            writingProgress.bestScore = finalScore;
        }
        
        if (finalScore >= 70 || writingProgress.attempts >= 3) {
            writingProgress.completed = true;
            writingProgress.completedAt = new Date();
        }
        
        await course.save();
        
        console.log(`✅ Grammar check complete! Score: ${finalScore}, Sentences: ${sentenceCount}, Attempts: ${writingProgress.attempts}`);
        
        res.json({
            success: true,
            score: finalScore,
            wordCount: wordCount,
            targetWordCount: targetWordCount,
            sentenceCount: sentenceCount,
            strengths: strengths.slice(0, 4),
            improvements: improvements.slice(0, 4),
            suggestions: suggestions.slice(0, 4),
            grammarErrors: grammarErrors.slice(0, 5),
            spellingErrors: spellingErrors.slice(0, 5),
            attemptNumber: writingProgress.attempts,
            bestScore: writingProgress.bestScore
        });
        
    } catch (error) {
        console.error('❌ Error in /writing/submit-real:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message || 'Server error while saving writing'
        });
    }
});




// تابع تصحیح شمارش جملات (نادیده گرفتن اختصارات)
function countRealSentences(text) {
    // لیست اختصارات رایج
    const abbreviations = ['a.m', 'p.m', 'Mr', 'Mrs', 'Ms', 'Dr', 'Prof', 'St', 'Ave', 'Blvd', 'Rd', 'i.e', 'e.g', 'etc', 'vs', 'inc', 'Jan', 'Feb', 'Mar', 'Apr', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    let processedText = text;
    
    // موقتاً نقطه‌های اختصارات را با یک نشانگر جایگزین کن
    abbreviations.forEach(abbr => {
        const regex = new RegExp(`\\b${abbr}\\.`, 'gi');
        processedText = processedText.replace(regex, `${abbr}__DOT__`);
    });
    
    // حالا جملات را بر اساس نقطه، علامت سوال، تعجب تقسیم کن
    const sentences = processedText.split(/[.!?]+/);
    
    // برگرداندن نقطه‌های اختصارات
    const realSentences = sentences.map(s => s.replace(/__DOT__/g, '.')).filter(s => s.trim().length > 0);
    
    return {
        count: realSentences.length,
        list: realSentences
    };
}



// ====== OPENAI GPT API FOR WRITING FEEDBACK ==========
const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

router.post('/writing/submit-with-gpt', auth, async (req, res) => {
    try {
        const { courseId, exerciseId, submission } = req.body;
        const userId = req.user._id;
        
        console.log('📝 GPT submission received');
        
        if (!submission || submission.trim().length < 30) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please write at least 30 characters.' 
            });
        }
        
        // دریافت بازخورد GPT
        let gptFeedback = null;
        try {
            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: `You are an English teacher. Analyze the writing and return ONLY JSON with: score(0-100), errors(array with type,original,correction,explanation), strengths(array), suggestions(array).`
                    },
                    {
                        role: "user",
                        content: `Analyze: "${submission}"`
                    }
                ],
                temperature: 0.3,
                max_tokens: 600
            });
            
            const content = completion.choices[0].message.content;
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                gptFeedback = JSON.parse(jsonMatch[0]);
            }
        } catch(e) {
            console.error('GPT error:', e.message);
        }
        
        // محاسبه آمار
        const wordCount = submission.trim().split(/\s+/).length;
        const sentences = submission.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const targetWordCount = 200;
        
        let finalScore = 50;
        if (gptFeedback && gptFeedback.score) {
            finalScore = gptFeedback.score;
        } else {
            const wordScore = Math.min(40, Math.floor((wordCount / targetWordCount) * 40));
            const sentenceScore = Math.min(30, Math.floor((sentences.length / 5) * 30));
            finalScore = Math.min(100, wordScore + sentenceScore + 20);
        }
        
        // ذخیره در دیتابیس
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ success: false, message: 'Course not found' });
        }
        
        if (!course.writingProgress) course.writingProgress = [];
        
        let writingProgress = course.writingProgress.find(
            p => p.studentId === userId.toString() && p.exerciseId === exerciseId
        );
        
        if (!writingProgress) {
            writingProgress = {
                studentId: userId.toString(),
                exerciseId: exerciseId,
                attempts: 0,
                bestScore: 0,
                submissions: [],
                startedAt: new Date()
            };
            course.writingProgress.push(writingProgress);
        }
        
        writingProgress.submissions.push({
            id: Date.now().toString(),
            text: submission,
            wordCount: wordCount,
            sentenceCount: sentences.length,
            submittedAt: new Date(),
            attemptNumber: writingProgress.attempts + 1,
            score: finalScore,
            gptFeedback: gptFeedback
        });
        writingProgress.attempts += 1;
        writingProgress.lastAttempt = new Date();
        
        if (finalScore > (writingProgress.bestScore || 0)) {
            writingProgress.bestScore = finalScore;
        }
        
        await course.save();
        
        res.json({
            success: true,
            score: finalScore,
            wordCount: wordCount,
            targetWordCount: targetWordCount,
            sentenceCount: sentences.length,
            strengths: gptFeedback?.strengths || [`You wrote ${wordCount} words`],
            improvements: (gptFeedback?.errors || []).slice(0, 5).map(e => `✗ "${e.original}" → "${e.correction}": ${e.explanation}`),
            suggestions: gptFeedback?.suggestions || ["Add more details to your writing", "Check your grammar"],
            grammarErrors: (gptFeedback?.errors || []).filter(e => e.type === 'grammar'),
            spellingErrors: (gptFeedback?.errors || []).filter(e => e.type === 'spelling'),
            attemptNumber: writingProgress.attempts,
            bestScore: writingProgress.bestScore
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;










