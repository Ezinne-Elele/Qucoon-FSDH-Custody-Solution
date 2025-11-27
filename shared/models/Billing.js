const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
  invoiceId: {
    type: String,
    required: true,
    unique: true,
  },
  clientId: {
    type: String,
    required: true,
    index: true,
  },
  invoiceDate: {
    type: Date,
    required: true,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  period: {
    startDate: { type: Date },
    endDate: { type: Date },
  },
  feeItems: [{
    feeType: { type: String },
    description: { type: String },
    quantity: { type: Number },
    rate: { type: Number },
    amount: { type: Number },
    templateId: { type: String },
  }],
  subtotal: {
    type: Number,
    required: true,
  },
  tax: {
    type: Number,
    default: 0,
  },
  total: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'NGN',
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
    default: 'draft',
  },
  adjustments: [{
    amount: { type: Number },
    reason: { type: String },
    approvedBy: { type: String },
    timestamp: { type: Date },
  }],
  glPosting: {
    posted: { type: Boolean, default: false },
    glReference: { type: String },
    postedAt: { type: Date },
  },
  emailSent: {
    type: Boolean,
    default: false,
  },
  emailSentAt: {
    type: Date,
  },
  createdBy: {
    type: String,
  },
  approvedBy: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

billingSchema.index({ clientId: 1, invoiceDate: -1 });
billingSchema.index({ status: 1, dueDate: 1 });

module.exports = mongoose.model('Billing', billingSchema);

