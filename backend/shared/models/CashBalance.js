const mongoose = require('mongoose');

const cashBalanceSchema = new mongoose.Schema({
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
  currency: {
    type: String,
    required: true,
    default: 'NGN',
    index: true,
  },
  balance: {
    type: Number,
    required: true,
    default: 0,
  },
  availableBalance: {
    type: Number,
    default: 0,
  },
  pendingDebits: {
    type: Number,
    default: 0,
  },
  pendingCredits: {
    type: Number,
    default: 0,
  },
  lastUpdatedTimestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
  flexcubeBalance: {
    type: Number,
  },
  flexcubeLastSync: {
    type: Date,
  },
  reconciliationStatus: {
    type: String,
    enum: ['matched', 'break', 'pending'],
    default: 'pending',
  },
  lastReconciliationDate: {
    type: Date,
  },
  metadata: {
    accountName: { type: String },
    accountType: { type: String },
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

// Compound index for efficient balance queries
cashBalanceSchema.index({ accountId: 1, currency: 1 }, { unique: true });
cashBalanceSchema.index({ clientId: 1, currency: 1 });
cashBalanceSchema.index({ lastUpdatedTimestamp: -1 });
cashBalanceSchema.index({ reconciliationStatus: 1 });

module.exports = mongoose.model('CashBalance', cashBalanceSchema);

