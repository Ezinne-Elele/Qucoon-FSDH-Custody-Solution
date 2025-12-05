const mongoose = require('mongoose');

const instrumentSchema = new mongoose.Schema({
  isin: {
    type: String,
    required: true,
    uppercase: true,
  },
  instrumentName: {
    type: String,
    required: true,
  },
  instrumentType: {
    type: String,
    enum: ['equity', 'bond', 'commodity', 'derivative', 'alternative'],
    required: true,
  },
  market: {
    type: String,
    enum: ['NGX', 'FMDQ', 'AFEX', 'LCSF', 'CSCS', 'OTC'],
  },
  currency: {
    type: String,
    default: 'NGN',
  },
  priceSource: {
    type: String,
    enum: ['NGX', 'CSCS', 'FMDQ', 'AFEX', 'SWIFT', 'manual'],
    default: 'manual',
  },
  currentPrice: {
    type: Number,
    default: 0,
  },
  lastPriceUpdate: {
    type: Date,
  },
  priceHistory: [{
    price: { type: Number },
    date: { type: Date },
    source: { type: String },
  }],
  metadata: {
    issuer: { type: String },
    maturityDate: { type: Date },
    couponRate: { type: Number },
    faceValue: { type: Number },
  },
  isActive: {
    type: Boolean,
    default: true,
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

instrumentSchema.index({ isin: 1 }, { unique: true });
instrumentSchema.index({ instrumentType: 1 });
instrumentSchema.index({ market: 1 });

module.exports = mongoose.model('Instrument', instrumentSchema);

