const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  accountId: {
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
  portfolioId: {
    type: String,
    index: true,
  },
  subAccountId: {
    type: String,
  },
  accountName: {
    type: String,
    required: true,
  },
  accountType: {
    type: String,
    enum: ['securities', 'cash', 'margin', 'custody'],
    required: true,
  },
  accountStatus: {
    type: String,
    enum: ['active', 'frozen', 'restricted', 'pending_kyc', 'closed'],
    default: 'active',
    index: true,
  },
  kycStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'expired'],
    default: 'pending',
  },
  tradeLimits: {
    maxTradeSize: { type: Number },
    maxDailyVolume: { type: Number },
    maxPositionValue: { type: Number },
    concentrationLimit: { type: Number }, // Percentage
  },
  priceLimits: {
    maxPriceDeviation: { type: Number }, // Percentage
    minPrice: { type: Number },
    maxPrice: { type: Number },
  },
  periodLimits: {
    maxSettlementDays: { type: Number, default: 5 },
    minSettlementDays: { type: Number, default: 1 },
  },
  cscsAccountNumber: {
    type: String,
  },
  cscsParticipantCode: {
    type: String,
  },
  flexcubeAccountId: {
    type: String,
  },
  currency: {
    type: String,
    default: 'NGN',
  },
  restrictions: [{
    type: { type: String },
    reason: { type: String },
    effectiveDate: { type: Date },
    expiryDate: { type: Date },
  }],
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

accountSchema.index({ clientId: 1, accountStatus: 1 });
accountSchema.index({ accountStatus: 1, kycStatus: 1 });

module.exports = mongoose.model('Account', accountSchema);

