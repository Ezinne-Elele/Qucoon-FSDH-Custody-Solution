const mongoose = require('mongoose');

const exceptionSchema = new mongoose.Schema({
  exceptionId: {
    type: String,
    required: true,
    unique: true,
  },
  category: {
    type: String,
    enum: ['trade_settlement', 'reconciliation', 'corporate_action', 'billing', 'system', 'security'],
    required: true,
    index: true,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  source: {
    type: String,
    enum: ['auto', 'manual'],
    default: 'auto',
  },
  relatedEntity: {
    entityType: { type: String },
    entityId: { type: String },
  },
  tradeId: {
    type: String,
    index: true,
    // Foreign key for failed settlement exceptions
  },
  description: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['open', 'assigned', 'in_progress', 'resolved', 'closed'],
    default: 'open',
    index: true,
  },
  assignedTo: {
    type: String,
  },
  sla: {
    targetResolutionTime: { type: Date },
    actualResolutionTime: { type: Date },
    breached: { type: Boolean, default: false },
  },
  escalationLevel: {
    type: Number,
    default: 0,
  },
  rootCause: {
    type: String,
  },
  resolution: {
    type: String,
  },
  resolvedBy: {
    type: String,
  },
  approvedBy: {
    type: String,
  },
  history: [{
    action: { type: String },
    userId: { type: String },
    timestamp: { type: Date },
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

exceptionSchema.index({ status: 1, category: 1 });
exceptionSchema.index({ assignedTo: 1, status: 1 });

module.exports = mongoose.model('Exception', exceptionSchema);

