const mongoose = require('mongoose');

const reconciliationSchema = new mongoose.Schema({
  reconciliationId: {
    type: String,
    required: true,
    unique: true,
  },
  reconciliationType: {
    type: String,
    enum: ['position', 'cash', 'corporate_action', 'trade'],
    required: true,
  },
  source: {
    type: String,
    enum: ['CSCS', 'NGX', 'Flexcube', 'SWIFT'],
    required: true,
  },
  reconciliationDate: {
    type: Date,
    required: true,
    index: true,
  },
  fileReference: {
    type: String,
  },
  records: [{
    isin: { type: String },
    clientId: { type: String },
    portfolioId: { type: String },
    systemQuantity: { type: Number },
    systemValue: { type: Number },
    externalQuantity: { type: Number },
    externalValue: { type: Number },
    difference: { type: Number },
    status: { type: String, enum: ['matched', 'break'], default: 'matched' },
    exceptionId: { type: String },
  }],
  summary: {
    totalRecords: { type: Number, default: 0 },
    matchedRecords: { type: Number, default: 0 },
    breakRecords: { type: Number, default: 0 },
    totalValue: { type: Number, default: 0 },
    differenceValue: { type: Number, default: 0 },
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  },
  exceptions: [{
    exceptionId: { type: String },
  }],
  reportGenerated: {
    type: Boolean,
    default: false,
  },
  reportSent: {
    type: Boolean,
    default: false,
  },
  createdBy: {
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

reconciliationSchema.index({ reconciliationDate: -1, source: 1 });
reconciliationSchema.index({ status: 1 });

module.exports = mongoose.model('Reconciliation', reconciliationSchema);

