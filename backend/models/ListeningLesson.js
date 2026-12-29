const mongoose = require('mongoose');

const vocabularyItemSchema = new mongoose.Schema({
  word: { type: String, required: true },
  meaning: { type: String, required: true },
  pronunciation: String,
  example: String
});

const questionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  type: { type: String, enum: ['multiple-choice', 'true-false'], default: 'multiple-choice' },
  options: [String],
  correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true }
});

const listeningLessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
  duration: { type: Number, default: 0 },
  audioUrl: { type: String, required: true },
  transcript: { type: String, default: '' },
  vocabulary: [vocabularyItemSchema],
  questions: [questionSchema],
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  sectionId: { type: String, default: null },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

// Clear existing model if it exists to prevent OverwriteModelError
if (mongoose.models.ListeningLesson) {
  delete mongoose.models.ListeningLesson;
}

module.exports = mongoose.model('ListeningLesson', listeningLessonSchema);