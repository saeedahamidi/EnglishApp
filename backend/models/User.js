
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      },
      message: 'Please enter a valid email address'
    }
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['learner', 'creator'],
    default: 'learner'
  },
  profileImage: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  
  // Password reset fields
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  resetPasswordCode: {
    type: String,
    default: null
  },
  resetPasswordCodeExpires: {
    type: Date,
    default: null
  },

  //%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
  // In User model, update enrolledCourses array
enrolledCourses: [{
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  completed: {
    type: Boolean,
    default: false
  },
  lastAccessed: {
    type: Date,
    default: Date.now
  },
  lastLesson: {
    type: String,
    default: ''
  },
  totalStudyTime: {
    type: Number, // in minutes
    default: 0
  }
}],

  
  createdCourses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate verification token
userSchema.methods.generateVerificationToken = function() {
  this.verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  return this.verificationToken;
};

// Generate password reset token
userSchema.methods.generatePasswordReset = function() {
  this.resetPasswordToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  this.resetPasswordExpires = Date.now() + 3600000; // 1 hour
  return this.resetPasswordToken;
};

// Generate 6-digit reset code
userSchema.methods.generateResetCode = function() {
  this.resetPasswordCode = Math.floor(100000 + Math.random() * 900000).toString();
  this.resetPasswordCodeExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
  return this.resetPasswordCode;
};

module.exports = mongoose.model('User', userSchema);

