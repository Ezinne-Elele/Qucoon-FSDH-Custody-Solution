const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  tradeId: {
    type: String,
    required: true,
    unique: true,
  },
  instructionId: {
    type: String,
    // Foreign key to Instruction record (indexed below)
  },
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
  },
  subAccountId: {
    type: String,
  },
  isin: {
    type: String,
    required: true,
    index: true,
  },
  tradeDate: {
    type: Date,
    required: true,
    index: true,
  },
  settlementDate: {
    type: Date,
    required: true,
  },
  tradeType: {
    type: String,
    enum: ['buy', 'sell'],
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  totalValue: {
    type: Number,
    required: true,
  },
  counterparty: {
    type: String,
    required: true,
  },
  counterpartyId: {
    type: String,
  },
  counterpartyCustodian: {
    type: String,
  },
  brokerId: {
    type: String,
  },
  brokerName: {
    type: String,
  },
  status: {
    type: String,
    enum: ['draft', 'validated', 'matched', 'settlement_pending', 'settled', 'closed', 'failed', 'cancelled'],
    default: 'draft',
    index: true,
  },
  settlementStatus: {
    type: String,
    enum: ['pending', 'matched', 'settled', 'failed'],
  },
  swiftMessageId: {
    type: String,
  },
  swiftStatus: {
    type: String,
    enum: ['pending', 'sent', 'confirmed', 'failed'],
  },
  cscsRef: {
    type: String,
  },
  cscsStatus: {
    type: String,
    enum: ['pending', 'sent', 'matched', 'settled', 'failed'],
  },
  settlementInstructionId: {
    type: String,
  },
  settlementMode: {
    type: String,
    enum: ['DVP', 'RVP', 'FOP'],
    default: 'DVP',
  },
  settlementCurrency: {
    type: String,
    default: 'NGN',
  },
  settlementLocation: {
    type: String,
    enum: ['domestic', 'international'],
  },
  validationErrors: [{
    field: { type: String },
    message: { type: String },
  }],
  limitChecks: {
    passed: { type: Boolean, default: false },
    checks: [{
      type: { type: String },
      limit: { type: Number },
      actual: { type: Number },
      passed: { type: Boolean },
    }],
  },
  lifecycleHistory: [{
    status: { type: String },
    timestamp: { type: Date },
    userId: { type: String },
    notes: { type: String },
  }],
  exceptions: [{
    exceptionId: { type: String },
    category: { type: String },
  }],
  positionCheck: {
    passed: { type: Boolean, default: false },
    availableQuantity: { type: Number },
    requiredQuantity: { type: Number },
    checkTimestamp: { type: Date },
  },
  accountStatusCheck: {
    passed: { type: Boolean, default: false },
    accountStatus: { type: String },
    kycStatus: { type: String },
    checkTimestamp: { type: Date },
  },
  glPostingId: {
    type: String,
  },
  flexcubeTransactionId: {
    type: String,
  },
  confirmationReportUrl: {
    type: String,
  },
  createdBy: {
    type: String,
    required: true,
  },
  validatedBy: {
    type: String,
  },
  settledBy: {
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

tradeSchema.index({ clientId: 1, tradeDate: -1 });
tradeSchema.index({ status: 1, settlementDate: 1 });
tradeSchema.index({ isin: 1, tradeDate: -1 });
tradeSchema.index({ instructionId: 1 });
tradeSchema.index({ accountId: 1, status: 1 });
tradeSchema.index({ settlementDate: 1, status: 1 });

module.exports = mongoose.model('Trade', tradeSchema);

