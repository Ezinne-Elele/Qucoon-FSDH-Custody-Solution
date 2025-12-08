const mongoose = require('mongoose');

const instructionSchema = new mongoose.Schema({
  instructionId: {
    type: String,
    required: true,
    unique: true,
  },
  clientId: {
    type: String,
    required: true,
    index: true,
  },
  portfolioId: {
    type: String,
  },
  subAccountId: {
    type: String,
  },
  isin: {
    type: String,
    required: true,
    index: true,
  },
  instrumentName: {
    type: String,
  },
  instructionType: {
    type: String,
    enum: ['buy', 'sell', 'cash_transfer', 'pledge', 'release'],
    default: 'buy',
  },
  priority: {
    type: String,
    enum: ['normal', 'high', 'urgent'],
    default: 'normal',
  },
  quantity: {
    type: Number,
    min: 0,
  },
  price: {
    type: Number,
    min: 0,
  },
  amount: {
    type: Number,
    min: 0,
  },
  settlementDate: {
    type: Date,
  },
  dueDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'pending_approval', 'approved', 'rejected', 'completed', 'settled'],
    default: 'draft',
    index: true,
  },
  makerComments: {
    type: String,
  },
  checkerComments: {
    type: String,
  },
  rejectionReason: {
    type: String,
  },
  attachments: [{
    fileName: { type: String },
    fileUrl: { type: String },
    uploadedAt: { type: Date, default: Date.now },
  }],
  createdBy: {
    type: String,
    required: true,
  },
  submittedBy: {
    type: String,
  },
  approvedBy: {
    type: String,
  },
  completedBy: {
    type: String,
  },
  history: [{
    status: { type: String },
    userId: { type: String },
    timestamp: { type: Date, default: Date.now },
    notes: { type: String },
  }],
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

instructionSchema.index({ status: 1, priority: 1 });
instructionSchema.index({ createdBy: 1, status: 1 });

module.exports = mongoose.model('Instruction', instructionSchema);


