const mongoose = require('mongoose');
const { encrypt } = require('../utils/encryption');

const clientSchema = new mongoose.Schema({
  clientId: {
    type: String,
    required: true,
    unique: true,
  },
  clientName: {
    type: String,
    required: true,
  },
  clientType: {
    type: String,
    enum: ['individual', 'corporate', 'institutional'],
    required: true,
  },
  kycStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'expired'],
    default: 'pending',
  },
  kycData: {
    taxId: { type: String },
    registrationNumber: { type: String },
    dateOfBirth: { type: Date },
    address: { type: String },
    phone: { type: String },
    email: { type: String },
    // Encrypted sensitive fields
    bankAccount: { type: String },
    identificationNumber: { type: String },
  },
  hierarchy: {
    parentClientId: { type: String },
    level: { type: Number, default: 0 },
  },
  portfolios: [{
    portfolioId: { type: String, required: true },
    portfolioName: { type: String, required: true },
    aum: { type: Number, default: 0 },
    subAccounts: [{
      subAccountId: { type: String },
      subAccountName: { type: String },
    }],
  }],
  assets: [{
    name: { type: String, required: true },
    isin: { type: String },
    assetType: { type: String },
    value: { type: Number, default: 0 },
    currency: { type: String, default: 'NGN' },
  }],
  restrictions: [{
    type: String,
  }],
  accountManager: {
    type: String,
  },
  contactEmail: {
    type: String,
  },
  contactPhone: {
    type: String,
  },
  address: {
    type: String,
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'closed', 'pending_closure'],
    default: 'active',
  },
  portfolioValue: {
    type: Number,
    default: 0,
  },
  cashBalance: {
    type: Number,
    default: 0,
  },
  lastValuationDate: {
    type: Date,
  },
  flexcubeAccountId: {
    type: String,
  },
  createdBy: {
    type: String,
  },
  approvedBy: {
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

// Encrypt sensitive fields before save
clientSchema.pre('save', function (next) {
  if (this.kycData?.bankAccount) {
    this.kycData.bankAccount = encrypt(this.kycData.bankAccount);
  }
  if (this.kycData?.identificationNumber) {
    this.kycData.identificationNumber = encrypt(this.kycData.identificationNumber);
  }
  next();
});

module.exports = mongoose.model('Client', clientSchema);

