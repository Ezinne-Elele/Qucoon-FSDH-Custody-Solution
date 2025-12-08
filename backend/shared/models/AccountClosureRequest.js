const mongoose = require('mongoose');

const accountClosureRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  clientId: {
    type: String,
    required: true,
    index: true,
  },
  clientName: {
    type: String,
    required: true,
  },
  requestedBy: {
    type: String,
    required: true, // userId of the staff member who requested closure
  },
  requestedByUsername: {
    type: String,
    required: true, // username for display
  },
  status: {
    type: String,
    enum: ['pending_approval', 'approved', 'rejected'],
    default: 'pending_approval',
    index: true,
  },
  reason: {
    type: String,
  },
  rejectionReason: {
    type: String,
  },
  approvedBy: {
    type: String, // userId
  },
  rejectedBy: {
    type: String, // userId
  },
  checkerComments: {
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
    index: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

accountClosureRequestSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('AccountClosureRequest', accountClosureRequestSchema);

