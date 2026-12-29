// backend/models/Payment.js
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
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
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'paypal', 'stripe', 'crypto', 'bank_transfer'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    unique: true
  },
  paymentGateway: {
    type: String,
    enum: ['stripe', 'paypal', 'razorpay', 'custom'],
    required: true
  },
  gatewayResponse: {
    type: Object,
    default: {}
  },
  refunds: [{
    amount: Number,
    reason: String,
    processedAt: Date,
    gatewayRefundId: String
  }],
  billingAddress: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    country: String,
    zipCode: String
  }
}, {
  timestamps: true
});

// Index for faster queries
paymentSchema.index({ user: 1, course: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ paymentStatus: 1 });
paymentSchema.index({ createdAt: 1 });

// Virtual for formatted amount
paymentSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount);
});

// Method to process refund
paymentSchema.methods.processRefund = function(amount, reason) {
  if (this.paymentStatus !== 'completed') {
    throw new Error('Can only refund completed payments');
  }

  if (amount > this.amount) {
    throw new Error('Refund amount cannot exceed payment amount');
  }

  this.refunds.push({
    amount,
    reason,
    processedAt: new Date()
  });

  if (amount === this.amount) {
    this.paymentStatus = 'refunded';
  }

  return this.save();
};

module.exports = mongoose.model('Payment', paymentSchema);