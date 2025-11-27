const Trade = require('../../../shared/models/Trade');
const Instrument = require('../../../shared/models/Instrument');
const Exception = require('../../../shared/models/Exception');
const mockSWIFT = require('../../../shared/mocks/swift');
const mockCSCS = require('../../../shared/mocks/cscs');
const mockFMDQ = require('../../../shared/mocks/fmdq');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateTradeId = () => {
  return `TRADE-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const validateTradeInputs = (tradeData) => {
  const errors = [];
  
  if (!tradeData.isin || tradeData.isin.length !== 12) {
    errors.push({ field: 'isin', message: 'ISIN must be 12 characters' });
  }
  
  if (tradeData.quantity <= 0) {
    errors.push({ field: 'quantity', message: 'Quantity must be positive' });
  }
  
  if (tradeData.price <= 0) {
    errors.push({ field: 'price', message: 'Price must be positive' });
  }
  
  if (new Date(tradeData.settlementDate) < new Date(tradeData.tradeDate)) {
    errors.push({ field: 'settlementDate', message: 'Settlement date must be after trade date' });
  }
  
  return errors;
};

const checkLimits = async (tradeData) => {
  const checks = [];
  
  // Mock limit checks
  const maxTradeValue = 10000000; // 10M NGN
  const tradeValue = tradeData.quantity * tradeData.price;
  
  checks.push({
    type: 'max_trade_value',
    limit: maxTradeValue,
    actual: tradeValue,
    passed: tradeValue <= maxTradeValue,
  });
  
  // Mock position limit check
  const maxPosition = 1000000; // 1M units
  checks.push({
    type: 'max_position',
    limit: maxPosition,
    actual: tradeData.quantity,
    passed: tradeData.quantity <= maxPosition,
  });
  
  return {
    passed: checks.every(c => c.passed),
    checks,
  };
};

const updateTradeLifecycle = (trade, status, userId, notes = '') => {
  trade.lifecycleHistory.push({
    status,
    timestamp: new Date(),
    userId,
    notes,
  });
  trade.status = status;
  trade.updatedAt = new Date();
};

const tradeService = {
  async getTrades({ clientId, status, startDate, endDate, page, limit }) {
    const query = {};
    
    if (clientId) query.clientId = clientId;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.tradeDate = {};
      if (startDate) query.tradeDate.$gte = new Date(startDate);
      if (endDate) query.tradeDate.$lte = new Date(endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [trades, total] = await Promise.all([
      Trade.find(query).sort({ tradeDate: -1 }).skip(skip).limit(limit),
      Trade.countDocuments(query),
    ]);
    
    return {
      trades,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getTradeById(tradeId) {
    return Trade.findOne({ tradeId });
  },

  async createTrade(tradeData) {
    // Validate inputs
    const validationErrors = validateTradeInputs(tradeData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`);
    }
    
    // Check limits
    const limitChecks = await checkLimits(tradeData);
    
    // Generate trade ID
    const tradeId = generateTradeId();
    
    // Calculate total value
    const totalValue = tradeData.quantity * tradeData.price;
    
    // Create trade
    const trade = new Trade({
      tradeId,
      ...tradeData,
      totalValue,
      status: 'draft',
      validationErrors,
      limitChecks,
      lifecycleHistory: [{
        status: 'draft',
        timestamp: new Date(),
        userId: tradeData.createdBy,
        notes: 'Trade created',
      }],
    });
    
    await trade.save();
    
    logger.info('Trade created', { tradeId, clientId: tradeData.clientId });
    
    return trade;
  },

  async validateTrade(tradeId, userId) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'draft') {
      throw new Error(`Trade cannot be validated from status: ${trade.status}`);
    }
    
    // Validate with CSCS (mock)
    const cscsValidation = await mockCSCS.validateTrade(trade);
    if (!cscsValidation.valid) {
      trade.validationErrors.push(...cscsValidation.errors);
      await trade.save();
      throw new Error('CSCS validation failed');
    }
    
    // Update lifecycle
    updateTradeLifecycle(trade, 'validated', userId, 'Trade validated successfully');
    trade.validatedBy = userId;
    
    await trade.save();
    
    logger.info('Trade validated', { tradeId, userId });
    
    return trade;
  },

  async matchTrade(tradeId, userId) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'validated') {
      throw new Error(`Trade cannot be matched from status: ${trade.status}`);
    }
    
    // Match with FMDQ (mock)
    const matchResult = await mockFMDQ.matchTrade(trade);
    if (!matchResult.matched) {
      throw new Error('Trade matching failed');
    }
    
    // Update lifecycle
    updateTradeLifecycle(trade, 'matched', userId, 'Trade matched successfully');
    
    await trade.save();
    
    logger.info('Trade matched', { tradeId, userId });
    
    return trade;
  },

  async settleTrade(tradeId, userId) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'matched') {
      throw new Error(`Trade cannot be settled from status: ${trade.status}`);
    }
    
    // Send SWIFT message (mock)
    const swiftResult = await mockSWIFT.sendSettlementMessage(trade);
    if (!swiftResult.success) {
      throw new Error('SWIFT message failed');
    }
    
    trade.swiftMessageId = swiftResult.messageId;
    trade.swiftStatus = 'sent';
    
    // Update lifecycle
    updateTradeLifecycle(trade, 'settled', userId, 'Trade settled successfully');
    trade.settledBy = userId;
    
    await trade.save();
    
    // Create exception if SWIFT confirmation fails (mock)
    setTimeout(async () => {
      const confirmation = await mockSWIFT.confirmSettlement(swiftResult.messageId);
      if (!confirmation.confirmed) {
        await this.createSettlementException(trade);
      } else {
        trade.swiftStatus = 'confirmed';
        await trade.save();
      }
    }, 2000);
    
    logger.info('Trade settled', { tradeId, userId, swiftMessageId: swiftResult.messageId });
    
    return trade;
  },

  async createSettlementException(trade) {
    const ExceptionModel = require('../../../shared/models/Exception');
    const exception = new ExceptionModel({
      exceptionId: `EXC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      category: 'trade_settlement',
      severity: 'high',
      source: 'auto',
      relatedEntity: {
        entityType: 'trade',
        entityId: trade.tradeId,
      },
      description: `SWIFT settlement confirmation failed for trade ${trade.tradeId}`,
      status: 'open',
    });
    
    await exception.save();
    trade.exceptions.push({ exceptionId: exception.exceptionId, category: 'trade_settlement' });
    await trade.save();
  },

  async updateTrade(tradeId, updates, userId) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (['settled', 'closed'].includes(trade.status)) {
      throw new Error('Cannot update settled or closed trade');
    }
    
    Object.assign(trade, updates);
    trade.updatedAt = new Date();
    
    await trade.save();
    
    logger.info('Trade updated', { tradeId, userId });
    
    return trade;
  },

  async cancelTrade(tradeId, userId) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (['settled', 'closed'].includes(trade.status)) {
      throw new Error('Cannot cancel settled or closed trade');
    }
    
    updateTradeLifecycle(trade, 'cancelled', userId, 'Trade cancelled');
    
    await trade.save();
    
    logger.info('Trade cancelled', { tradeId, userId });
    
    return trade;
  },
};

module.exports = tradeService;

