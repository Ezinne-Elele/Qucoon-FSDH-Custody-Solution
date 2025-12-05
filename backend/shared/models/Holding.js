const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema({
  accountId: {
    type: String,
    required: true,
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
  isin: {
    type: String,
    required: true,
    index: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  value: {
    type: Number,
    default: 0,
    min: 0,
  },
  averageCost: {
    type: Number,
    default: 0,
  },
  lastPrice: {
    type: Number,
    default: 0,
  },
  lastPriceUpdate: {
    type: Date,
  },
  dateUpdated: {
    type: Date,
    default: Date.now,
    index: true,
  },
  // For FIFO/LIFO cost basis tracking
  lots: [{
    quantity: { type: Number },
    cost: { type: Number },
    acquisitionDate: { type: Date },
    tradeId: { type: String },
  }],
  // Pending trades that will affect this holding
  pendingQuantity: {
    type: Number,
    default: 0,
  },
  metadata: {
    instrumentName: { type: String },
    instrumentType: { type: String },
    currency: { type: String, default: 'NGN' },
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

// Compound index for efficient position checks
holdingSchema.index({ accountId: 1, isin: 1 }, { unique: true });
holdingSchema.index({ clientId: 1, isin: 1 });
holdingSchema.index({ dateUpdated: -1 });

module.exports = mongoose.model('Holding', holdingSchema);

