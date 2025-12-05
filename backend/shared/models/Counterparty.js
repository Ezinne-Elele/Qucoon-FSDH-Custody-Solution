const mongoose = require('mongoose');

const counterpartySchema = new mongoose.Schema({
  counterpartyId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['stockbroker', 'bank', 'international_bank', 'settlement_institution', 'asset_manager'],
    required: true,
  },
  country: {
    type: String,
    default: 'NG',
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },
  contactInfo: {
    email: { type: String },
    phone: { type: String },
    address: { type: String },
  },
  swiftCode: {
    type: String,
  },
  cscsCode: {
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
});

counterpartySchema.index({ name: 1 });
counterpartySchema.index({ type: 1 });
counterpartySchema.index({ status: 1 });

module.exports = mongoose.model('Counterparty', counterpartySchema);

