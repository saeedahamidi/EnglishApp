
const mongoose = require('mongoose');

// Speaking Topic Schema
const speakingTopicSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  question: { 
    type: String, 
    required: true 
  },
  duration: { 
    type: Number, 
    default: 120 
  },
  prompt: { 
    type: String 
  },
  vocabulary: [{ 
    type: String 
  }],
  tips: [{ 
    type: String 
  }],
  level: { 
    type: String, 
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  order: { 
    type: Number, 
    default: 0 
  }
}, {
  _id: true,
  timestamps: false
});



// Writing Progress Schema - آپدیت شده
const writingProgressSchema = new mongoose.Schema({
  studentId: { 
    type: String, 
    required: true 
  },
  exerciseId: { 
    type: String, 
    required: true 
  },
  exerciseTitle: {
    type: String,
    required: true
  },
  exerciseData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  submissions: [{
    id: { type: String },
    text: { type: String },
    wordCount: { type: Number, default: 0 },
    sentenceCount: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
    attemptNumber: { type: Number, default: 1 },
    score: { type: Number, default: 0 },
    feedback: {
      score: Number,
      wordCount: Number,
      targetWordCount: Number,
      sentenceCount: Number,
      strengths: [String],
      improvements: [String],
      suggestions: [String],
      corrections: [{
        original: String,
        corrected: String,
        explanation: String,
        type: String
      }]
    },
    grammarIssues: { type: Number, default: 0 }
  }],
  attempts: { 
    type: Number, 
    default: 0 
  },
  bestScore: { 
    type: Number, 
    default: 0 
  },
  lastAttempt: { 
    type: Date 
  },
  completed: { 
    type: Boolean, 
    default: false 
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});


// Writing Exercise Schema - نسخه نهایی با مقدار پیش‌فرض برای همه فیلدها
const writingExerciseSchema = new mongoose.Schema({
  // فیلدهای اصلی
  title: { type: String, default: '' },
  prompt: { type: String, default: '' },
  wordLimit: { type: Number, default: 200 },
  hints: { type: [String], default: [] },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  duration: { type: Number, default: 30 },
  focus: { type: String, default: '' },
  order: { type: Number, default: 0 },
  listeningContent: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
  vocabulary: { type: [String], default: [] },
  keyPoints: { type: [String], default: [] },
  sectionTitle: { type: String, default: '' },
  sectionIndex: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  
  // فیلدهای جدید آموزشی - با مقدار پیش‌فرض
  learningObjective: { type: String, default: '' },
  warmUpQuestion: { type: String, default: '' },
  textType: { type: String, default: 'Essay' },
  level: { type: String, default: 'B1' },
  modelText: { type: String, default: '' },
  modelAnalysis: { type: String, default: '' },
  teacherModelAnswer: { type: String, default: '' },
  usefulVocabulary: { type: Array, default: [] },
  structureTemplate: { type: String, default: '' },
  controlledPractice: { type: String, default: '' },
  selfChecklist: { type: Array, default: [] },
  commonMistakes: { type: Array, default: [] },
  homeworkTask: { type: String, default: '' },
  resources: { type: Array, default: [] },
  
  completed: { type: Boolean, default: false },
  lastAttempt: { type: Date, default: null },
  bestScore: { type: Number, default: 0 },
  attempts: { type: Number, default: 0 }
}, { _id: true });


// Grammar Lesson Schema
const grammarLessonSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  slug: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  },
  description: { 
    type: String 
  },
  level: { 
    type: String, 
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    default: 'A1'
  },
  order: { 
    type: Number, 
    default: 0 
  },
  estimatedDuration: { 
    type: Number, 
    default: 15 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  sections: [{
    id: { 
      type: String 
    },
    type: { 
      type: String, 
      enum: ['explanation', 'formula', 'examples', 'exercise', 'matching', 'reordering'],
      required: true
    },
    order: { 
      type: Number, 
      default: 0 
    },
    content: mongoose.Schema.Types.Mixed
  }],
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  _id: true,
  timestamps: false
});

// Reading Lesson Schema
const readingLessonSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  slug: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  },
  content: { 
    type: String, 
    required: true 
  },
  translation: { 
    type: String 
  },
  level: { 
    type: String, 
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    default: 'A1'
  },
  category: { 
    type: String 
  },
  estimatedReadTime: { 
    type: Number, 
    default: 10 
  },
  wordCount: { 
    type: Number, 
    default: 0 
  },
  tags: [{ 
    type: String 
  }],
  audioUrl: { 
    type: String 
  },
  order: { 
    type: Number, 
    default: 0 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  },
  vocabulary: [{
    word: { type: String, required: true },
    meaning: { type: String, required: true },
    pronunciation: { type: String },
    example: { type: String }
  }],
  questions: [{
    id: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['multiple-choice', 'true-false', 'short-answer'],
      required: true 
    },
    question: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true },
    explanation: { type: String },
    points: { type: Number, default: 1 }
  }],
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
}, {
  _id: true,
  timestamps: false
});

// Reading Progress Schema
const readingProgressSchema = new mongoose.Schema({
  studentId: { 
    type: String, 
    required: true 
  },
  lessonId: { 
    type: String, 
    required: true 
  },
  lessonTitle: { 
    type: String, 
    required: true 
  },
  progress: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 100
  },
  score: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 100
  },
  timeSpent: { 
    type: Number, 
    default: 0 
  },
  completed: { 
    type: Boolean, 
    default: false 
  },
  completedAt: { 
    type: Date 
  },
  startedAt: { 
    type: Date, 
    default: Date.now 
  },
  lastActivity: { 
    type: Date, 
    default: Date.now 
  },
  answers: mongoose.Schema.Types.Mixed,
  vocabularyProgress: [{
    word: String,
    meaning: String,
    mastered: { type: Boolean, default: false },
    reviewCount: { type: Number, default: 0 },
    lastReviewed: Date
  }],
  notes: { 
    type: String 
  },
  readingSpeed: { 
    type: Number, 
    default: 0 
  },
  comprehensionScore: { 
    type: Number, 
    default: 0 
  },
  streak: { 
    type: Number, 
    default: 0 
  },
  totalWordsRead: { 
    type: Number, 
    default: 0 
  },
  performanceStats: {
    averageSpeed: Number,
    totalPracticeTime: Number,
    completionRate: Number,
    weakAreas: [String],
    strongAreas: [String]
  }
}, {
  timestamps: true
});

// Video Schema
const videoSchema = new mongoose.Schema({
  title: { 
    type: String, 
    default: 'Untitled Video'  
  },
  videoUrl: { 
    type: String, 
    default: ''  
  },
  description: { 
    type: String 
  },
  duration: { 
    type: String 
  },
  order: { 
    type: Number, 
    default: 0 
  },
  fileSize: { 
    type: String 
  },
  isPreview: { 
    type: Boolean, 
    default: false 
  },
  thumbnail: { 
    type: String 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Audio Schema
const audioSchema = new mongoose.Schema({
  title: { 
    type: String, 
    default: 'Untitled Audio'  
  },
  audioUrl: { 
    type: String, 
    default: ''  
  },
  duration: { 
    type: String 
  },
  order: { 
    type: Number, 
    default: 0 
  },
  fileSize: { 
    type: String 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// PDF Schema
const pdfSchema = new mongoose.Schema({
  title: { 
    type: String, 
    default: 'Untitled PDF'  
  },
  pdfUrl: { 
    type: String, 
    default: '' 
  },
  description: { 
    type: String 
  },
  pageCount: { 
    type: Number 
  },
  fileSize: { 
    type: String 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Slide Schema
const slideSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  slideUrl: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  slideCount: { 
    type: Number 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Vocabulary Schema
const vocabularySchema = new mongoose.Schema({
  word: { 
    type: String, 
    required: true 
  },
  meaning: { 
    type: String, 
    required: true 
  },
  pronunciation: { 
    type: String 
  },
  example: { 
    type: String 
  },
  audioUrl: { 
    type: String 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Listening Lesson Schema - 
const listeningLessonSchema = new mongoose.Schema({
  title: { type: String, default: 'Untitled Listening Lesson' },
  description: { type: String, default: '' },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  duration: { type: Number, default: 0 },
  audioUrl: { type: String, default: '' },
  transcript: { type: String, default: '' },
  vocabulary: { type: [{
    word: String,
    meaning: String,
    pronunciation: String,
    example: String
  }], default: [] },
  questions: { type: [{
    id: String,
    text: String,
    type: { type: String, enum: ['multiple-choice', 'true-false'], default: 'multiple-choice' },
    options: [String],
    correctAnswer: String
  }], default: [] },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Section Schema - 
const sectionSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  order: { 
    type: Number, 
    default: 0 
  },
  sectionType: { 
    type: String, 
    enum: ['grammar', 'writing', 'listening', 'speaking', 'pronunciation', 'vocabulary', 'reading', 'introduction', 'practice', 'assessment'],
    default: 'introduction'
  },
  videos: { type: [videoSchema], default: [] },
  audios: { type: [audioSchema], default: [] },
  pdfs: { type: [pdfSchema], default: [] },
  slides: { type: [slideSchema], default: [] },
  vocabularies: { type: [vocabularySchema], default: [] },
  speakingTopics: { type: [speakingTopicSchema], default: [] },
  writingExercises: { type: [writingExerciseSchema], default: [] },
  grammarLessons: { type: [grammarLessonSchema], default: [] },
  readingLessons: { type: [readingLessonSchema], default: [] },
  listeningLessons: { type: [listeningLessonSchema], default: [] }
}, {
  timestamps: true
});

// Grammar Progress Schema
const grammarProgressSchema = new mongoose.Schema({
  studentId: { 
    type: String, 
    required: true 
  },
  lessonId: { 
    type: String, 
    required: true 
  },
  lessonTitle: {
    type: String,
    required: true
  },
  completedSections: [{ 
    type: String 
  }],
  progress: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 100
  },
  score: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 100
  },
  attempts: { 
    type: Number, 
    default: 0 
  },
  lastAttempt: { 
    type: Date 
  },
  timeSpent: { 
    type: Number, 
    default: 0 
  },
  answers: mongoose.Schema.Types.Mixed,
  completed: { 
    type: Boolean, 
    default: false 
  },
  sectionScores: [{
    sectionId: String,
    sectionType: String,
    score: Number,
    maxScore: Number,
    timeSpent: Number,
    completed: Boolean,
    answers: mongoose.Schema.Types.Mixed,
    submittedAt: Date
  }],
  quizResults: [{
    quizId: String,
    score: Number,
    totalQuestions: Number,
    correctAnswers: Number,
    timeSpent: Number,
    submittedAt: Date
  }],
  overallGrade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    default: 'F'
  },
  performanceStats: {
    averageScore: Number,
    totalTimeSpent: Number,
    completionRate: Number,
    weakAreas: [String],
    strongAreas: [String]
  },
  testResults: [{
    testId: String,
    testTitle: String,
    score: Number,
    totalQuestions: Number,
    correctAnswers: Number,
    timeSpent: Number,
    submittedAt: Date,
    answers: mongoose.Schema.Types.Mixed
  }],
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// ========== MAIN COURSE SCHEMA ==========
const courseSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true
  },
  description: { 
    type: String, 
    required: true 
  },
  shortDescription: { 
    type: String 
  },
  price: { 
    type: Number, 
    required: true,
    min: 0
  },
  category: { 
    type: String, 
    required: true 
  },
  level: { 
    type: String, 
    enum: ['beginner', 'intermediate', 'advanced', 'all-levels'],
    required: true 
  },
  duration: { 
    type: String, 
    default: '40 hours' 
  },
  coverImage: { 
    type: String 
  },
  language: { 
    type: String, 
    default: 'English' 
  },
  instructor: {
    _id: { 
      type: String, 
      required: true 
    },
    name: { 
      type: String, 
      required: true 
    },
    email: { 
      type: String 
    },
    avatar: { 
      type: String 
    }
  },
  whatYouWillLearn: { type: [String], default: [] },
  requirements: { type: [String], default: [] },
  targetAudience: { type: [String], default: [] },
  
  // YouTube URLs (single videos)
  youtubeUrls: { type: [String], default: [] },
  
  // ========== YOUTUBE PLAYLISTS - ADDED ==========
  youtubePlaylists: {
    type: [{
      playlistUrl: {
        type: String,
        required: true,
        trim: true
      },
      videos: [{
        title: {
          type: String,
          trim: true
        },
        url: {
          type: String,
          trim: true
        },
        duration: {
          type: String
        },
        thumbnail: {
          type: String
        }
      }],
      addedAt: {
        type: Date,
        default: Date.now
      }
    }],
    default: []
  },
  // ========== END OF YOUTUBE PLAYLISTS ==========
  
  sections: { type: [sectionSchema], default: [] },
  
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  learners: [{
    user: { 
      type: String, 
      required: true 
    },
    enrolledAt: { 
      type: Date, 
      default: Date.now 
    },
    progress: { 
      type: Number, 
      default: 0 
    },
    completed: { 
      type: Boolean, 
      default: false 
    }
  }],
  studentsEnrolled: { 
    type: Number, 
    default: 0 
  },
  rating: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: { 
    type: Number, 
    default: 0 
  },
  reviews: [{
    user: { 
      type: String, 
      required: true 
    },
    userName: { 
      type: String 
    },
    rating: { 
      type: Number, 
      required: true, 
      min: 1, 
      max: 5 
    },
    comment: { 
      type: String 
    },
    createdAt: { 
      type: Date, 
      default: Date.now 
    }
  }],
  isPublished: { 
    type: Boolean, 
    default: false 
  },
  isFeatured: { 
    type: Boolean, 
    default: false 
  },
  isFree: { 
    type: Boolean, 
    default: false 
  },
  totalVideos: { 
    type: Number, 
    default: 0 
  },
  totalAudios: { 
    type: Number, 
    default: 0 
  },
  totalPDFs: { 
    type: Number, 
    default: 0 
  },
  totalSlides: { 
    type: Number, 
    default: 0 
  },
  totalVocabulary: { 
    type: Number, 
    default: 0 
  },
  totalSpeakingTopics: { 
    type: Number, 
    default: 0 
  },
  totalWritingExercises: { 
    type: Number, 
    default: 0 
  },
  totalGrammarLessons: { 
    type: Number, 
    default: 0 
  },
  totalReadingLessons: {
    type: Number, 
    default: 0 
  },
  totalListeningLessons: {
    type: Number,
    default: 0
  },
  totalExams: { 
    type: Number, 
    default: 0 
  },
  totalLessons: { 
    type: Number, 
    default: 0 
  },
  grammarProgress: [grammarProgressSchema],
  readingProgress: [readingProgressSchema],
  writingProgress: [writingProgressSchema],
  externalLinks: [{ 
    type: String 
  }],
  originalLink: { 
    type: String 
  },
  tags: [{ 
    type: String 
  }],
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  estimatedCompletionTime: { 
    type: String 
  },
  providesCertificate: { 
    type: Boolean, 
    default: false 
  },
  certificateTemplate: { 
    type: String 
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals
courseSchema.virtual('totalSections').get(function() {
  return this.sections ? this.sections.length : 0;
});

courseSchema.virtual('totalGrammarLessonsCount').get(function() {
  if (!this.sections) return 0;
  return this.sections.reduce((total, section) => {
    return total + (section.grammarLessons?.length || 0);
  }, 0);
});

courseSchema.virtual('totalContentItems').get(function() {
  if (!this.sections) return 0;
  return this.sections.reduce((total, section) => {
    return total + 
      (section.videos?.length || 0) +
      (section.audios?.length || 0) +
      (section.pdfs?.length || 0) +
      (section.slides?.length || 0) +
      (section.vocabularies?.length || 0) +
      (section.speakingTopics?.length || 0) +
      (section.writingExercises?.length || 0) +
      (section.grammarLessons?.length || 0) +
      (section.readingLessons?.length || 0) +
      (section.listeningLessons?.length || 0);
  }, 0);
});

// Pre-save middleware
courseSchema.pre('save', function(next) {
  this.totalVideos = this.sections.reduce((total, section) => total + (section.videos?.length || 0), 0);
  this.totalAudios = this.sections.reduce((total, section) => total + (section.audios?.length || 0), 0);
  this.totalPDFs = this.sections.reduce((total, section) => total + (section.pdfs?.length || 0), 0);
  this.totalSlides = this.sections.reduce((total, section) => total + (section.slides?.length || 0), 0);
  this.totalVocabulary = this.sections.reduce((total, section) => total + (section.vocabularies?.length || 0), 0);
  this.totalSpeakingTopics = this.sections.reduce((total, section) => total + (section.speakingTopics?.length || 0), 0);
  this.totalWritingExercises = this.sections.reduce((total, section) => total + (section.writingExercises?.length || 0), 0);
  this.totalGrammarLessons = this.sections.reduce((total, section) => total + (section.grammarLessons?.length || 0), 0);
  this.totalReadingLessons = this.sections.reduce((total, section) => total + (section.readingLessons?.length || 0), 0);
  this.totalListeningLessons = this.sections.reduce((total, section) => total + (section.listeningLessons?.length || 0), 0);

  this.totalLessons = this.totalVideos + this.totalAudios + this.totalPDFs + this.totalSlides + 
                      this.totalVocabulary + this.totalSpeakingTopics + this.totalWritingExercises +
                      this.totalGrammarLessons + this.totalReadingLessons + this.totalListeningLessons;
  
  this.studentsEnrolled = this.learners ? this.learners.length : 0;
  this.isFree = this.price === 0;
  
  if (!this.shortDescription && this.description) {
    this.shortDescription = this.description.substring(0, 150) + (this.description.length > 150 ? '...' : '');
  }
  
  next();
});

// Methods
courseSchema.methods.updateReadingProgress = function(studentId, lessonId, progressData) {
  const existingProgress = this.readingProgress.find(
    progress => progress.studentId === studentId && progress.lessonId === lessonId
  );
  
  if (existingProgress) {
    Object.assign(existingProgress, progressData, { lastActivity: new Date() });
  } else {
    this.readingProgress.push({
      studentId,
      lessonId,
      ...progressData,
      lastActivity: new Date()
    });
  }
  
  return this.save();
};

courseSchema.methods.addReadingLesson = function(sectionIndex, lessonData) {
  if (!this.sections[sectionIndex]) {
    throw new Error('Section not found');
  }
  
  const section = this.sections[sectionIndex];
  const newLesson = {
    ...lessonData,
    order: section.readingLessons.length
  };
  
  section.readingLessons.push(newLesson);
  return this.save();
};

courseSchema.methods.addSection = function(sectionData) {
  const newSection = {
    ...sectionData,
    order: this.sections.length,
    videos: [],
    audios: [],
    pdfs: [],
    slides: [],
    vocabularies: [],
    speakingTopics: [],
    writingExercises: [],
    grammarLessons: []
  };
  
  this.sections.push(newSection);
  return this.save();
};

courseSchema.methods.addGrammarLesson = function(sectionIndex, lessonData) {
  if (!this.sections[sectionIndex]) {
    throw new Error('Section not found');
  }
  
  const section = this.sections[sectionIndex];
  const newLesson = {
    ...lessonData,
    order: section.grammarLessons.length
  };
  
  section.grammarLessons.push(newLesson);
  return this.save();
};

courseSchema.methods.updateGrammarProgress = function(studentId, lessonId, progressData) {
  const existingProgress = this.grammarProgress.find(
    progress => progress.studentId === studentId && progress.lessonId === lessonId
  );
  
  if (existingProgress) {
    Object.assign(existingProgress, progressData, { lastAttempt: new Date() });
  } else {
    this.grammarProgress.push({
      studentId,
      lessonId,
      ...progressData,
      lastAttempt: new Date()
    });
  }
  
  return this.save();
};

courseSchema.methods.addSpeakingTopic = function(sectionIndex, topicData) {
  if (!this.sections[sectionIndex]) {
    throw new Error('Section not found');
  }
  
  const section = this.sections[sectionIndex];
  const newTopic = {
    ...topicData,
    order: section.speakingTopics.length
  };
  
  section.speakingTopics.push(newTopic);
  return this.save();
};

courseSchema.methods.updateWritingProgress = function(studentId, exerciseId, progressData) {
  const existingProgress = this.writingProgress.find(
    progress => progress.studentId === studentId && progress.exerciseId === exerciseId
  );
  
  if (existingProgress) {
    Object.assign(existingProgress, progressData, { lastAttempt: new Date() });
  } else {
    this.writingProgress.push({
      studentId,
      exerciseId,
      ...progressData,
      lastAttempt: new Date()
    });
  }
  
  return this.save();
};

courseSchema.methods.addWritingExercise = function(sectionIndex, exerciseData) {
  if (!this.sections[sectionIndex]) {
    throw new Error('Section not found');
  }
  
  const section = this.sections[sectionIndex];
  const newExercise = {
    ...exerciseData,
    order: section.writingExercises.length
  };
  
  section.writingExercises.push(newExercise);
  return this.save();
};

// Static methods
courseSchema.statics.getPopularCourses = function(limit = 10) {
  return this.find({ isPublished: true })
    .sort({ studentsEnrolled: -1, rating: -1 })
    .limit(limit)
    .exec();
};

courseSchema.statics.searchCourses = function(query, filters = {}) {
  const searchQuery = {
    isPublished: true,
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
      { shortDescription: { $regex: query, $options: 'i' } },
      { category: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ]
  };
  
  if (filters.category) {
    searchQuery.category = new RegExp(filters.category, 'i');
  }
  
  if (filters.level) {
    searchQuery.level = filters.level;
  }
  
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    searchQuery.price = {};
    if (filters.minPrice !== undefined) searchQuery.price.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) searchQuery.price.$lte = filters.maxPrice;
  }
  
  if (filters.minRating !== undefined) {
    searchQuery.rating = { $gte: filters.minRating };
  }
  
  return this.find(searchQuery)
    .sort({ rating: -1, studentsEnrolled: -1, createdAt: -1 })
    .exec();
};

// Indexes
courseSchema.index({ title: 'text', description: 'text', shortDescription: 'text' });
courseSchema.index({ category: 1, isPublished: 1 });
courseSchema.index({ level: 1, isPublished: 1 });
courseSchema.index({ price: 1, isPublished: 1 });
courseSchema.index({ rating: -1, isPublished: 1 });
courseSchema.index({ studentsEnrolled: -1, isPublished: 1 });
courseSchema.index({ createdAt: -1, isPublished: 1 });
courseSchema.index({ isFeatured: 1, isPublished: 1 });

module.exports = mongoose.model('Course', courseSchema);





