const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    index: true,
  },
  userId: {
    type: String,
    required: true,
    index: true,
  },
  userRole: {
    type: String,
    required: true,
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  requestBody: {
    type: String,
  },
  responseStatus: {
    type: Number,
  },
  responseTime: {
    type: Number,
  },
  beforeState: {
    type: mongoose.Schema.Types.Mixed,
  },
  afterState: {
    type: mongoose.Schema.Types.Mixed,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: false,
});

// Immutable - prevent updates
auditLogSchema.pre(['update', 'updateOne', 'findOneAndUpdate'], function () {
  throw new Error('Audit logs are immutable');
});

// Index for efficient queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);

