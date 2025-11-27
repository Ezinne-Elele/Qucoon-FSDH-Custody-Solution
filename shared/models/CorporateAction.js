const mongoose = require('mongoose');

const corporateActionSchema = new mongoose.Schema({
  actionId: {
    type: String,
    required: true,
    unique: true,
  },
  isin: {
    type: String,
    required: true,
    index: true,
  },
  actionType: {
    type: String,
    enum: ['dividend', 'bonus', 'rights', 'split', 'merger', 'acquisition', 'delisting'],
    required: true,
  },
  announcementDate: {
    type: Date,
    required: true,
  },
  exDate: {
    type: Date,
    required: true,
  },
  recordDate: {
    type: Date,
    required: true,
  },
  paymentDate: {
    type: Date,
  },
  source: {
    type: String,
    enum: ['SWIFT', 'NGX', 'CSCS', 'manual'],
    default: 'manual',
  },
  sourceReference: {
    type: String,
  },
  details: {
    rate: { type: Number },
    ratio: { type: String },
    amount: { type: Number },
    currency: { type: String, default: 'NGN' },
  },
  clientEntitlements: [{
    clientId: { type: String, required: true },
    portfolioId: { type: String },
    holdingQuantity: { type: Number },
    entitlementQuantity: { type: Number },
    entitlementValue: { type: Number },
    electionStatus: { type: String, enum: ['pending', 'accepted', 'rejected', 'default'] },
    electionForm: { type: String },
    notified: { type: Boolean, default: false },
    notifiedAt: { type: Date },
  }],
  reminders: [{
    reminderDate: { type: Date },
    sent: { type: Boolean, default: false },
  }],
  status: {
    type: String,
    enum: ['pending', 'active', 'closed', 'cancelled'],
    default: 'pending',
  },
  reconciled: {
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

corporateActionSchema.index({ isin: 1, recordDate: -1 });
corporateActionSchema.index({ status: 1, recordDate: 1 });

module.exports = mongoose.model('CorporateAction', corporateActionSchema);

