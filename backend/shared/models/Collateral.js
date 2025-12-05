const mongoose = require('mongoose');

const collateralSchema = new mongoose.Schema({
  lienId: {
    type: String,
    required: true,
    unique: true,
  },
  clientId: {
    type: String,
    required: true,
    index: true,
  },
  portfolioId: {
    type: String,
  },
  isin: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
  haircut: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  marketValue: {
    type: Number,
    required: true,
  },
  collateralValue: {
    type: Number,
    required: true,
  },
  instructionType: {
    type: String,
    enum: ['pledge', 'release', 'adjust'],
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'released', 'expired'],
    default: 'pending',
  },
  restrictions: {
    preventMovement: { type: Boolean, default: true },
    preventSale: { type: Boolean, default: false },
  },
  approvedBy: {
    type: String,
  },
  releasedBy: {
    type: String,
  },
  expiryDate: {
    type: Date,
  },
  history: [{
    action: { type: String },
    userId: { type: String },
    timestamp: { type: Date },
    notes: { type: String },
  }],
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

collateralSchema.index({ clientId: 1, status: 1 });
collateralSchema.index({ isin: 1, status: 1 });

module.exports = mongoose.model('Collateral', collateralSchema);

