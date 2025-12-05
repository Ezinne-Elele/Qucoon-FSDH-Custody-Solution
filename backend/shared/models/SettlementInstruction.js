const mongoose = require('mongoose');

const settlementInstructionSchema = new mongoose.Schema({
  instructionId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  tradeId: {
    type: String,
    required: true,
    index: true,
  },
  instructionType: {
    type: String,
    enum: ['CSCS', 'SWIFT'],
    required: true,
  },
  
  // 1. Trade Identification Information
  tradeDate: {
    type: Date,
    required: true,
  },
  settlementDate: {
    type: Date,
    required: true,
  },
  settlementCycle: {
    type: String,
    default: 'T+2',
  },
  
  // 2. Security (Instrument) Details
  isin: {
    type: String,
    required: true,
  },
  instrumentCode: {
    type: String, // CSCS instrument code
  },
  securityName: {
    type: String,
    required: true,
  },
  assetType: {
    type: String,
    enum: ['Equity', 'Bond', 'ETF', 'Derivative', 'Commodity'],
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  grossConsideration: {
    type: Number,
    required: true,
  },
  
  // 3. Settlement Parties
  // Delivering Party (Seller's Custodian)
  deliveringCustodian: {
    type: String,
  },
  deliveringCustodianCode: {
    type: String, // CSCS participant code
  },
  deliveringCscsAccount: {
    type: String,
  },
  deliveringClientAccount: {
    type: String,
  },
  
  // Receiving Party (Buyer's Custodian)
  receivingCustodian: {
    type: String,
    required: true,
  },
  receivingCustodianCode: {
    type: String, // CSCS participant code
    required: true,
  },
  receivingCscsAccount: {
    type: String,
    required: true,
  },
  receivingClientAccount: {
    type: String,
    required: true,
  },
  
  // 4. Cash Settlement Details
  settlementAmount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'NGN',
  },
  cashSettlementBank: {
    type: String,
  },
  cashAccountNumber: {
    type: String,
  },
  
  // 5. Settlement Method
  settlementMethod: {
    type: String,
    enum: ['DVP1', 'DVP2', 'DVP3', 'RVP', 'FOP'],
    default: 'DVP3',
  },
  
  // 6. Standing Settlement Instructions (SSI)
  cashSSI: {
    bankName: { type: String },
    accountNumber: { type: String },
    accountName: { type: String },
    swiftCode: { type: String },
  },
  securitiesSSI: {
    cscsAccount: { type: String },
    participantCode: { type: String },
    accountName: { type: String },
  },
  
  // 7. Miscellaneous Fields
  tradeType: {
    type: String,
    enum: ['buy', 'sell'],
    required: true,
  },
  market: {
    type: String,
    default: 'NGX',
  },
  counterpartyParticipantId: {
    type: String,
  },
  purposeCode: {
    type: String,
  },
  fees: {
    type: Number,
    default: 0,
  },
  taxes: {
    type: Number,
    default: 0,
  },
  
  // Status Fields
  status: {
    type: String,
    enum: ['pending', 'matched', 'settled', 'failed', 'cancelled'],
    default: 'pending',
    index: true,
  },
  authorizationHistory: [{
    action: {
      type: String,
      enum: ['submitted', 'approved', 'rejected', 'sent', 'matched', 'settled'],
    },
    userId: { type: String },
    userRole: { type: String },
    timestamp: { type: Date, default: Date.now },
    comments: { type: String },
    ipAddress: { type: String },
  }],
  authorizedBy: {
    type: String,
  },
  authorizedAt: {
    type: Date,
  },
  rejectedBy: {
    type: String,
  },
  rejectedAt: {
    type: Date,
  },
  rejectionReason: {
    type: String,
  },
  
  // External References
  cscsRef: {
    type: String,
  },
  swiftMessageId: {
    type: String,
  },
  matchedAt: {
    type: Date,
  },
  settledAt: {
    type: Date,
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

settlementInstructionSchema.index({ status: 1, createdAt: -1 });
settlementInstructionSchema.index({ tradeId: 1 });
settlementInstructionSchema.index({ settlementDate: 1 });

module.exports = mongoose.model('SettlementInstruction', settlementInstructionSchema);

