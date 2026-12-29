// backend/models/Certificate.js
const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  certificateId: {
    type: String,
    unique: true,
    required: true
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  grades: {
    overall: { type: Number, min: 0, max: 100 },
    attendance: { type: Number, min: 0, max: 100 },
    assignments: { type: Number, min: 0, max: 100 },
    tests: { type: Number, min: 0, max: 100 }
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'revoked'],
    default: 'active'
  },
  verificationUrl: {
    type: String,
    unique: true
  },
  qrCode: {
    type: String
  },
  metadata: {
    type: Object,
    default: {}
  }
}, {
  timestamps: true
});

// Generate unique certificate ID
certificateSchema.pre('save', function(next) {
  if (!this.certificateId) {
    this.certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  if (!this.verificationUrl) {
    this.verificationUrl = `${process.env.BASE_URL}/verify-certificate/${this.certificateId}`;
  }
  
  next();
});

// Generate QR code (you would integrate with a QR code generator)
certificateSchema.methods.generateQRCode = function() {
  // Implementation for QR code generation
  this.qrCode = `QR-CODE-${this.certificateId}`;
  return this.save();
};

// Check if certificate is valid
certificateSchema.methods.isValid = function() {
  if (this.status !== 'active') return false;
  if (this.expiryDate && new Date() > this.expiryDate) return false;
  return true;
};

module.exports = mongoose.model('Certificate', certificateSchema);