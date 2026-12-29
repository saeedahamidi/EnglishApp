// backend/models/FlowStatus.js
const mongoose = require('mongoose');

const flowStatusSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  questionsCompleted: {
    type: Boolean,
    default: false
  },
  goalsCompleted: {
    type: Boolean,
    default: false
  },
  questionsData: {
    answers: [String],
    analysis: Object,
    submittedAt: Date
  },
  goalsData: {
    selectedGoals: [String],
    studyPreferences: Object,
    submittedAt: Date
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Create index for faster queries
flowStatusSchema.index({ user: 1 });

// Create index for completed status
flowStatusSchema.index({ questionsCompleted: 1, goalsCompleted: 1 });

module.exports = mongoose.model('FlowStatus', flowStatusSchema);