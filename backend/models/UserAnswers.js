
//backend/models/UserAnswers.js
const mongoose = require("mongoose");

const userAnswersSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  answers: {
    type: [String],
    required: true
  },
  questionType: {
    type: String,
    enum: ['placement', 'assessment', 'preferences'],
    default: 'placement'
  },
  analysis: {
    level: String,
    interests: [String],
    learningStyle: String,
    goal: String
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
    flowStatus: {
    questionsCompleted: { type: Boolean, default: false },
    goalsCompleted: { type: Boolean, default: false },
    recommendationsViewed: { type: Boolean, default: false },
    completedAt: { type: Date },
    lastUpdated: { type: Date, default: Date.now }
  }
}, {
  timestamps: true
});

// Index for faster queries
userAnswersSchema.index({ userId: 1 });
userAnswersSchema.index({ submittedAt: -1 });

module.exports = mongoose.model("UserAnswers", userAnswersSchema);




