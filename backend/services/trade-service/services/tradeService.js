const Trade = require('../../../shared/models/Trade');
const Instrument = require('../../../shared/models/Instrument');
const Account = require('../../../shared/models/Account');
const Holding = require('../../../shared/models/Holding');
const CashBalance = require('../../../shared/models/CashBalance');
const Exception = require('../../../shared/models/Exception');
const AuditLog = require('../../../shared/models/AuditLog');
const Counterparty = require('../../../shared/models/Counterparty');
const SettlementInstruction = require('../../../shared/models/SettlementInstruction');
const Client = require('../../../shared/models/Client');
const Instruction = require('../../../shared/models/Instruction');
const logger = require('../../../shared/config/logger');
const axios = require('axios');

// Mock API base URLs
const MOCK_API_BASE = process.env.MOCK_INTEGRATIONS_URL || 'http://localhost:3007';

// Generate unique, immutable Trade ID
// Format: TRD-YYYYMMDD-##### (e.g., TRD-20250105-00123)
const generateTradeId = async () => {
  const date = new Date();
  const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  
  // Ensure uniqueness by checking database
  let attempts = 0;
  let tradeId;
  let isUnique = false;
  
  while (!isUnique && attempts < 100) {
    // Generate sequence number (00001-99999)
    const seq = String(Math.floor(Math.random() * 99999) + 1).padStart(5, '0');
    tradeId = `TRD-${dateStr}-${seq}`;
    
    // Check if this ID already exists
    const existing = await Trade.findOne({ tradeId });
    if (!existing) {
      isUnique = true;
    } else {
      attempts++;
      // If collision, add timestamp milliseconds to ensure uniqueness
      if (attempts > 10) {
        const ms = String(Date.now()).slice(-3);
        tradeId = `TRD-${dateStr}-${seq.slice(0, 2)}${ms}`;
        const existing2 = await Trade.findOne({ tradeId });
        if (!existing2) {
          isUnique = true;
        }
      }
    }
  }
  
  if (!isUnique) {
    // Fallback: use timestamp-based ID
    const timestamp = Date.now();
    tradeId = `TRD-${dateStr}-${String(timestamp).slice(-5)}`;
  }
  
  return tradeId;
};

// ============================================
// 1. TRADE CAPTURE AND VALIDATION
// ============================================

const validateTradeInputs = (tradeData) => {
  const errors = [];
  
  // Mandatory Field Validation
  if (!tradeData.isin || tradeData.isin.length !== 12) {
    errors.push({ field: 'isin', message: 'ISIN must be 12 characters' });
  }
  
  if (!tradeData.accountId) {
    errors.push({ field: 'accountId', message: 'Account ID is required' });
  }
  
  if (!tradeData.tradeDate) {
    errors.push({ field: 'tradeDate', message: 'Trade Date is required' });
  }
  
  if (!tradeData.settlementDate) {
    errors.push({ field: 'settlementDate', message: 'Settlement Date is required' });
  }
  
  if (!tradeData.quantity || tradeData.quantity <= 0) {
    errors.push({ field: 'quantity', message: 'Quantity must be positive' });
  }
  
  if (!tradeData.price || tradeData.price <= 0) {
    errors.push({ field: 'price', message: 'Price must be positive' });
  }
  
  // Date validation
  if (tradeData.tradeDate && tradeData.settlementDate) {
    if (new Date(tradeData.settlementDate) < new Date(tradeData.tradeDate)) {
      errors.push({ field: 'settlementDate', message: 'Settlement date must be after trade date' });
    }
  }
  
  return errors;
};

// Position Check - Verify sufficient holdings for sell trades
const performPositionCheck = async (tradeData) => {
  if (tradeData.tradeType !== 'sell') {
    return { passed: true, availableQuantity: null, requiredQuantity: null };
  }
  
  const holding = await Holding.findOne({
    accountId: tradeData.accountId,
    isin: tradeData.isin,
  });
  
  const availableQuantity = holding ? holding.quantity : 0;
  const requiredQuantity = tradeData.quantity;
  const passed = availableQuantity >= requiredQuantity;
  
  return {
    passed,
    availableQuantity,
    requiredQuantity,
    checkTimestamp: new Date(),
  };
};

// Account Status Check
const performAccountStatusCheck = async (accountId) => {
  const account = await Account.findOne({ accountId });
  
  if (!account) {
    return { passed: false, accountStatus: 'NOT_FOUND', kycStatus: null };
  }
  
  const statusCheck = account.accountStatus === 'active';
  const kycCheck = account.kycStatus === 'approved';
  const passed = statusCheck && kycCheck;
  
  return {
    passed,
    accountStatus: account.accountStatus,
    kycStatus: account.kycStatus,
    checkTimestamp: new Date(),
  };
};

// Limit Checks - Trade, Price, Period limits
const performLimitChecks = async (tradeData) => {
  const account = await Account.findOne({ accountId: tradeData.accountId });
  if (!account || !account.tradeLimits) {
    // Default limits if account not found
    return {
      passed: true,
      checks: [],
    };
  }
  
  const checks = [];
  const tradeValue = tradeData.quantity * tradeData.price;
  
  // Trade size limit
  if (account.tradeLimits.maxTradeSize) {
    checks.push({
      type: 'max_trade_size',
      limit: account.tradeLimits.maxTradeSize,
      actual: tradeData.quantity,
      passed: tradeData.quantity <= account.tradeLimits.maxTradeSize,
    });
  }
  
  // Trade value limit
  if (account.tradeLimits.maxPositionValue) {
    checks.push({
      type: 'max_position_value',
      limit: account.tradeLimits.maxPositionValue,
      actual: tradeValue,
      passed: tradeValue <= account.tradeLimits.maxPositionValue,
    });
  }
  
  // Price limit checks
  if (account.priceLimits) {
    if (account.priceLimits.minPrice && tradeData.price < account.priceLimits.minPrice) {
      checks.push({
        type: 'min_price',
        limit: account.priceLimits.minPrice,
        actual: tradeData.price,
        passed: false,
      });
    }
    
    if (account.priceLimits.maxPrice && tradeData.price > account.priceLimits.maxPrice) {
      checks.push({
        type: 'max_price',
        limit: account.priceLimits.maxPrice,
        actual: tradeData.price,
        passed: false,
      });
    }
  }
  
  // Period limit checks
  if (account.periodLimits) {
    const settlementDays = Math.floor(
      (new Date(tradeData.settlementDate) - new Date(tradeData.tradeDate)) / (1000 * 60 * 60 * 24)
    );
    
    if (account.periodLimits.maxSettlementDays && settlementDays > account.periodLimits.maxSettlementDays) {
      checks.push({
        type: 'max_settlement_days',
        limit: account.periodLimits.maxSettlementDays,
        actual: settlementDays,
        passed: false,
      });
    }
    
    if (account.periodLimits.minSettlementDays && settlementDays < account.periodLimits.minSettlementDays) {
      checks.push({
        type: 'min_settlement_days',
        limit: account.periodLimits.minSettlementDays,
        actual: settlementDays,
        passed: false,
      });
    }
  }
  
  return {
    passed: checks.every(c => c.passed),
    checks,
  };
};

// Update trade lifecycle and log audit
const updateTradeLifecycle = async (trade, status, userId, notes = '', ipAddress = null) => {
  const beforeState = { status: trade.status };
  
  trade.lifecycleHistory.push({
    status,
    timestamp: new Date(),
    userId,
    notes,
  });
  trade.status = status;
  trade.updatedAt = new Date();
  
  await trade.save();
  
  // Log to audit trail
  await AuditLog.create({
    action: `trade_status_change`,
    userId,
    userRole: 'staff', // Should come from user context
    ipAddress,
    beforeState,
    afterState: { status },
    timestamp: new Date(),
  });
  
  logger.info('Trade lifecycle updated', { tradeId: trade.tradeId, status, userId });
};

// ============================================
// 2. SETTLEMENT INSTRUCTION GENERATION
// ============================================

// Generate unique instruction ID
const generateInstructionId = () => {
  const date = new Date();
  const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const seq = String(Math.floor(Math.random() * 99999) + 1).padStart(5, '0');
  return `SI-${dateStr}-${seq}`;
};

const generateSettlementInstruction = async (trade) => {
  const instrument = await Instrument.findOne({ isin: trade.isin });
  const account = await Account.findOne({ accountId: trade.accountId });
  const counterparty = await Counterparty.findOne({ counterpartyId: trade.counterpartyId });
  
  if (!instrument) {
    throw new Error(`Instrument with ISIN ${trade.isin} not found`);
  }
  if (!account) {
    throw new Error(`Account ${trade.accountId} not found`);
  }
  
  // Determine if domestic or international
  const isDomestic = instrument?.market === 'NGX' || instrument?.market === 'FMDQ' || !trade.settlementLocation || trade.settlementLocation === 'domestic';
  const instructionType = isDomestic ? 'CSCS' : 'SWIFT';
  
  // Calculate settlement cycle (T+2 default)
  const tradeDate = new Date(trade.tradeDate);
  const settlementDate = new Date(trade.settlementDate);
  const daysDiff = Math.floor((settlementDate - tradeDate) / (1000 * 60 * 60 * 24));
  const settlementCycle = `T+${daysDiff}`;
  
  // Determine delivering and receiving parties based on trade type
  const isBuy = trade.tradeType === 'buy';
  const receivingCustodian = isBuy ? 'FSDH Merchant Bank' : (counterparty?.name || 'Counterparty Custodian');
  const deliveringCustodian = isBuy ? (counterparty?.name || 'Counterparty Custodian') : 'FSDH Merchant Bank';
  
  // Generate instruction ID
  const instructionId = generateInstructionId();
  
  // Create settlement instruction record
  const settlementInstruction = new SettlementInstruction({
    instructionId,
    tradeId: trade.tradeId,
    instructionType,
    
    // 1. Trade Identification Information
    tradeDate: trade.tradeDate,
    settlementDate: trade.settlementDate,
    settlementCycle,
    
    // 2. Security (Instrument) Details
    isin: trade.isin,
    instrumentCode: instrument.cscsCode || instrument.isin,
    securityName: instrument.name || instrument.description,
    assetType: instrument.type || 'Equity',
    quantity: trade.quantity,
    price: trade.price,
    grossConsideration: trade.totalValue,
    
    // 3. Settlement Parties
    deliveringCustodian,
    deliveringCustodianCode: isBuy ? (counterparty?.cscsCode || '') : (account.cscsParticipantCode || 'FSDH001'),
    deliveringCscsAccount: isBuy ? (counterparty?.cscsCode || '') : (account.cscsAccountNumber || trade.accountId),
    deliveringClientAccount: isBuy ? '' : trade.accountId,
    
    receivingCustodian,
    receivingCustodianCode: isBuy ? (account.cscsParticipantCode || 'FSDH001') : (counterparty?.cscsCode || ''),
    receivingCscsAccount: isBuy ? (account.cscsAccountNumber || trade.accountId) : (counterparty?.cscsCode || ''),
    receivingClientAccount: isBuy ? trade.accountId : '',
    
    // 4. Cash Settlement Details
    settlementAmount: trade.totalValue,
    currency: trade.settlementCurrency || 'NGN',
    cashSettlementBank: 'FSDH Merchant Bank',
    cashAccountNumber: account.flexcubeAccountId || account.accountId,
    
    // 5. Settlement Method
    settlementMethod: trade.settlementMode === 'DVP' ? 'DVP3' : (trade.settlementMode || 'DVP3'),
    
    // 6. Standing Settlement Instructions (SSI)
    cashSSI: {
      bankName: 'FSDH Merchant Bank',
      accountNumber: account.flexcubeAccountId || account.accountId,
      accountName: account.accountName,
      swiftCode: 'FSDHNGLA',
    },
    securitiesSSI: {
      cscsAccount: account.cscsAccountNumber || trade.accountId,
      participantCode: account.cscsParticipantCode || 'FSDH001',
      accountName: account.accountName,
    },
    
    // 7. Miscellaneous Fields
    tradeType: trade.tradeType,
    market: instrument.market || 'NGX',
    counterpartyParticipantId: counterparty?.cscsCode || trade.counterpartyId,
    purposeCode: 'NORMAL',
    fees: 0,
    taxes: 0,
    
    // Status - starts as pending after sending to CSD
    status: 'pending',
    authorizationHistory: [{
      action: 'sent',
      userId: trade.createdBy || 'system',
      userRole: 'system',
      timestamp: new Date(),
      comments: 'Settlement instruction sent to CSD automatically after trade validation',
    }],
  });
  
  await settlementInstruction.save();
  
  // Automatically send to CSD
  try {
    if (instructionType === 'CSCS') {
      // Send to CSCS
      const response = await axios.post(`${MOCK_API_BASE}/cscs/settlement-instruction`, {
        instructionId: settlementInstruction.instructionId,
        tradeId: trade.tradeId,
        clientAccountNumber: settlementInstruction.receivingCscsAccount,
        isin: trade.isin,
        quantity: trade.quantity,
        tradeDate: trade.tradeDate,
        settlementDate: trade.settlementDate,
        settlementMethod: settlementInstruction.settlementMethod,
        deliveringCustodian: settlementInstruction.deliveringCustodian,
        receivingCustodian: settlementInstruction.receivingCustodian,
      });
      
      settlementInstruction.cscsRef = response.data.cscsRef;
      settlementInstruction.status = 'pending';
      settlementInstruction.authorizationHistory.push({
        action: 'sent',
        userId: 'system',
        userRole: 'system',
        timestamp: new Date(),
        comments: `Sent to CSCS with reference: ${response.data.cscsRef}`,
      });
      
      // Update trade
      trade.cscsRef = response.data.cscsRef;
      trade.cscsStatus = 'sent';
      trade.settlementInstructionId = instructionId;
      
      logger.info('Settlement instruction sent to CSCS', { instructionId, cscsRef: response.data.cscsRef });
    } else {
      // Send SWIFT MT54x
      const response = await axios.post(`${MOCK_API_BASE}/swift/settlement-instruction`, {
        instructionId: settlementInstruction.instructionId,
        tradeId: trade.tradeId,
        isin: trade.isin,
        settlementDate: trade.settlementDate,
        quantity: trade.quantity,
        currency: trade.settlementCurrency || 'NGN',
        settlementMethod: settlementInstruction.settlementMethod,
        counterpartyDetails: {
          counterpartyId: settlementInstruction.counterpartyParticipantId,
          counterpartyCustodian: settlementInstruction.deliveringCustodian,
        },
      });
      
      settlementInstruction.swiftMessageId = response.data.messageId;
      settlementInstruction.status = 'pending';
      settlementInstruction.authorizationHistory.push({
        action: 'sent',
        userId: 'system',
        userRole: 'system',
        timestamp: new Date(),
        comments: `Sent via SWIFT with message ID: ${response.data.messageId}`,
      });
      
      // Update trade
      trade.swiftMessageId = response.data.messageId;
      trade.swiftStatus = 'sent';
      trade.settlementInstructionId = instructionId;
      
      logger.info('Settlement instruction sent via SWIFT', { instructionId, messageId: response.data.messageId });
    }
    
    await settlementInstruction.save();
    await trade.save();
    
    return { 
      success: true, 
      instructionId, 
      type: instructionType,
      status: 'pending'
    };
  } catch (error) {
    logger.error('Failed to send settlement instruction to CSD', { instructionId, error: error.message });
    // Still save the instruction but mark as failed
    settlementInstruction.status = 'failed';
    await settlementInstruction.save();
    throw new Error(`Failed to send settlement instruction: ${error.message}`);
  }
};

// ============================================
// 3. AUTOMATIC EXCEPTION CREATION FOR TRADE FAILURES
// ============================================

// Generic function to create exceptions for any trade failure
const createTradeException = async (trade, reason, category = 'trade_settlement', severity = 'high', failurePoint = 'settlement') => {
  const exception = new Exception({
    exceptionId: `EXC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    category,
    severity,
    source: 'auto',
    tradeId: trade.tradeId,
    relatedEntity: {
      entityType: 'trade',
      entityId: trade.tradeId,
    },
    description: `Trade ${trade.tradeId} failed at ${failurePoint}: ${reason}`,
    status: 'open',
    sla: {
      targetResolutionTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours SLA
    },
    createdAt: new Date(),
  });
  
  await exception.save();
  
  // Link exception to trade
  if (!trade.exceptions) {
    trade.exceptions = [];
  }
  trade.exceptions.push({ exceptionId: exception.exceptionId, category });
  await trade.save();
  
  logger.error('Trade exception created', { 
    tradeId: trade.tradeId, 
    exceptionId: exception.exceptionId,
    failurePoint,
    reason 
  });
  
  return exception;
};

// Legacy function for backward compatibility
const createFailedSettlementException = async (trade, reason) => {
  return createTradeException(trade, reason, 'trade_settlement', 'high', 'settlement');
};

// ============================================
// 4. POST-SETTLEMENT UPDATES
// ============================================

const updateHolding = async (trade) => {
  const holding = await Holding.findOne({
    accountId: trade.accountId,
    isin: trade.isin,
  });
  
  if (trade.tradeType === 'buy') {
    if (holding) {
      holding.quantity += trade.quantity;
      holding.value = holding.quantity * trade.price;
      holding.averageCost = ((holding.averageCost * (holding.quantity - trade.quantity)) + (trade.price * trade.quantity)) / holding.quantity;
      holding.dateUpdated = new Date();
    } else {
      const newHolding = new Holding({
        accountId: trade.accountId,
        clientId: trade.clientId,
        portfolioId: trade.portfolioId,
        subAccountId: trade.subAccountId,
        isin: trade.isin,
        quantity: trade.quantity,
        value: trade.quantity * trade.price,
        averageCost: trade.price,
        lastPrice: trade.price,
        lastPriceUpdate: new Date(),
        dateUpdated: new Date(),
      });
      await newHolding.save();
      return;
    }
  } else if (trade.tradeType === 'sell') {
    if (holding) {
      holding.quantity -= trade.quantity;
      holding.value = holding.quantity * (holding.averageCost || trade.price);
      holding.dateUpdated = new Date();
    } else {
      throw new Error('Cannot sell: No holding found');
    }
  }
  
  await holding.save();
  logger.info('Holding updated', { tradeId: trade.tradeId, accountId: trade.accountId, isin: trade.isin });
};

const processCashSettlement = async (trade) => {
  const account = await Account.findOne({ accountId: trade.accountId });
  if (!account?.flexcubeAccountId) {
    logger.warn('No Flexcube account ID found', { accountId: trade.accountId });
    return;
  }
  
  const amount = trade.totalValue;
  const transactionType = trade.tradeType === 'buy' ? 'Debit' : 'Credit';
  
  try {
    const response = await axios.post(`${MOCK_API_BASE}/flexcube/payment-instruction`, {
      accountId: account.flexcubeAccountId,
      amount,
      currency: trade.settlementCurrency || 'NGN',
      transactionType,
      tradeId: trade.tradeId,
    });
    
    if (response.data.success) {
      trade.flexcubeTransactionId = response.data.flexcubeRef;
      await trade.save();
      logger.info('Cash settlement processed', { tradeId: trade.tradeId, flexcubeRef: response.data.flexcubeRef });
    } else {
      throw new Error('Flexcube payment instruction failed');
    }
  } catch (error) {
    logger.error('Cash settlement failed', { tradeId: trade.tradeId, error: error.message });
    throw error;
  }
};

const postGLEntry = async (trade) => {
  try {
    const response = await axios.post(`${MOCK_API_BASE}/gl/posting`, {
      tradeId: trade.tradeId,
      glCode: trade.tradeType === 'buy' ? 'DR-SECURITIES' : 'CR-SECURITIES',
      amount: trade.totalValue,
      currency: trade.settlementCurrency || 'NGN',
      debitAccount: trade.tradeType === 'buy' ? 'SECURITIES' : 'CASH',
      creditAccount: trade.tradeType === 'buy' ? 'CASH' : 'SECURITIES',
    });
    
    if (response.data.success) {
      trade.glPostingId = response.data.postingId;
      await trade.save();
      logger.info('GL entry posted', { tradeId: trade.tradeId, postingId: response.data.postingId });
    }
  } catch (error) {
    logger.error('GL posting failed', { tradeId: trade.tradeId, error: error.message });
    // Don't throw - GL posting failure shouldn't block settlement
  }
};

const sendSettlementNotification = async (trade) => {
  try {
    // Get client email from Client model
    const client = await Client.findOne({ clientId: trade.clientId });
    if (!client || !client.kycData?.email) {
      logger.warn('Client email not found for settlement notification', { 
        tradeId: trade.tradeId, 
        clientId: trade.clientId 
      });
      return;
    }
    
    const recipientEmail = client.kycData.email;
    const account = await Account.findOne({ accountId: trade.accountId });
    const instrument = await Instrument.findOne({ isin: trade.isin });
    
    // Create detailed email body
    const emailBody = `
      Trade Settlement Complete

      Trade ID: ${trade.tradeId}
      Trade Date: ${new Date(trade.tradeDate).toLocaleDateString()}
      Settlement Date: ${new Date(trade.settlementDate).toLocaleDateString()}
      
      Security: ${instrument?.name || trade.isin}
      ISIN: ${trade.isin}
      Quantity: ${trade.quantity.toLocaleString()} units
      Price: ₦${trade.price.toLocaleString()}
      Total Value: ₦${trade.totalValue.toLocaleString()}
      
      Trade Type: ${trade.tradeType === 'buy' ? 'Purchase' : 'Sale'}
      Settlement Status: Settled
      
      Your trade has been successfully settled. The securities and cash have been processed.
      
      If you have any questions, please contact your relationship manager.
      
      Best regards,
      FSDH Custody Services
    `;
    
    await axios.post(`${MOCK_API_BASE}/smtp/send`, {
      recipientList: [recipientEmail],
      subject: `Trade Settlement Complete - ${trade.tradeId}`,
      bodyContent: emailBody,
      attachment: null,
    });
    
    logger.info('Settlement notification sent to client', { 
      tradeId: trade.tradeId, 
      clientId: trade.clientId,
      email: recipientEmail 
    });
  } catch (error) {
    logger.error('Settlement notification failed', { tradeId: trade.tradeId, error: error.message });
    // Don't throw - notification failure shouldn't block settlement
  }
};

// ============================================
// MAIN TRADE SERVICE
// ============================================

const tradeService = {
  async getTrades({ clientId, status, startDate, endDate, page, limit, accountId }) {
    const query = {};
    
    if (clientId) query.clientId = clientId;
    if (accountId) query.accountId = accountId;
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
    // Basic validation at creation - just mandatory fields
    // Full pre-settlement validation happens when moving to "validated" status
    const validationErrors = validateTradeInputs(tradeData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`);
    }
    
    // Validate counterparty exists and get counterparty name
    let counterpartyName = '';
    if (tradeData.counterpartyId) {
      const counterparty = await Counterparty.findOne({ counterpartyId: tradeData.counterpartyId });
      if (!counterparty) {
        throw new Error(`Counterparty with ID ${tradeData.counterpartyId} not found`);
      }
      if (counterparty.status !== 'active') {
        throw new Error(`Counterparty ${counterparty.counterpartyId} is not active`);
      }
      counterpartyName = counterparty.name;
      // Automatically set brokerId from counterpartyId
      tradeData.brokerId = tradeData.counterpartyId;
      tradeData.brokerName = counterpartyName;
    }
    
    // Generate unique, immutable trade ID
    const tradeId = await generateTradeId();
    
    // Calculate total value
    const totalValue = tradeData.quantity * tradeData.price;
    
    // Create trade in draft status
    // Pre-settlement validation will be performed when moving to "validated" status
    const trade = new Trade({
      tradeId,
      ...tradeData,
      counterparty: counterpartyName, // Store name for display
      totalValue,
      status: 'draft',
      validationErrors: [], // Will be populated during validation
      limitChecks: { passed: false, checks: [] }, // Will be populated during validation
      positionCheck: { passed: false }, // Will be populated during validation
      accountStatusCheck: { passed: false }, // Will be populated during validation
      lifecycleHistory: [{
        status: 'draft',
        timestamp: new Date(),
        userId: tradeData.createdBy,
        notes: 'Trade created - pending pre-settlement validation',
      }],
    });
    
    await trade.save();
    
    // Log audit
    await AuditLog.create({
      action: 'trade_created',
      userId: tradeData.createdBy,
      userRole: 'maker',
      afterState: { tradeId, status: 'draft' },
      timestamp: new Date(),
    });
    
    logger.info('Trade created in draft status', { tradeId, clientId: tradeData.clientId, accountId: tradeData.accountId });
    
    return trade;
  },

  async validateTrade(tradeId, userId, ipAddress = null) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'draft') {
      throw new Error(`Trade cannot be validated from status: ${trade.status}`);
    }
    
    // ============================================
    // PRE-SETTLEMENT VALIDATION CHECKS
    // All checks must pass before moving to Validated status
    // ============================================
    
    // 1. Mandatory Field Capture and Existence Checks
    
    // 1.1. Instrument Existence Check
    const instrument = await Instrument.findOne({ isin: trade.isin });
    if (!instrument) {
      const errorMsg = `Instrument with ISIN ${trade.isin} not found in Instrument master file`;
      await AuditLog.create({
        action: 'trade_validation_failed',
        userId,
        userRole: 'checker',
        ipAddress,
        beforeState: { status: trade.status },
        afterState: { status: 'draft', reason: errorMsg },
        timestamp: new Date(),
      });
      // Create exception for validation failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'validation');
      throw new Error(errorMsg);
    }
    
    // 1.2. Account Existence and Status Check
    const accountStatusCheck = await performAccountStatusCheck(trade.accountId);
    if (!accountStatusCheck.passed) {
      const errorMsg = `Account status check failed: Account is ${accountStatusCheck.accountStatus}, KYC is ${accountStatusCheck.kycStatus}`;
      await AuditLog.create({
        action: 'trade_validation_failed',
        userId,
        userRole: 'checker',
        ipAddress,
        beforeState: { status: trade.status },
        afterState: { status: 'draft', reason: errorMsg },
        timestamp: new Date(),
      });
      // Create exception for validation failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'validation');
      throw new Error(errorMsg);
    }
    
    // 1.3. Mandatory Data Presence Check (already validated at creation, but verify again)
    const inputValidationErrors = validateTradeInputs({
      isin: trade.isin,
      accountId: trade.accountId,
      quantity: trade.quantity,
      price: trade.price,
      tradeDate: trade.tradeDate,
      settlementDate: trade.settlementDate,
    });
    if (inputValidationErrors.length > 0) {
      const errorMsg = `Mandatory field validation failed: ${inputValidationErrors.map(e => e.message).join(', ')}`;
      await AuditLog.create({
        action: 'trade_validation_failed',
        userId,
        userRole: 'checker',
        ipAddress,
        beforeState: { status: trade.status },
        afterState: { status: 'draft', reason: errorMsg },
        timestamp: new Date(),
      });
      // Create exception for validation failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'validation');
      throw new Error(errorMsg);
    }
    
    // 2. Control and Limit Checks
    
    // 2.1. Position Check (Short Selling Control) - for sell trades
    const positionCheck = await performPositionCheck({
      tradeType: trade.tradeType,
      accountId: trade.accountId,
      isin: trade.isin,
      quantity: trade.quantity,
    });
    if (!positionCheck.passed) {
      const errorMsg = `Position check failed: Available quantity ${positionCheck.availableQuantity} is less than required ${positionCheck.requiredQuantity}. Short selling is not allowed.`;
      await AuditLog.create({
        action: 'trade_validation_failed',
        userId,
        userRole: 'checker',
        ipAddress,
        beforeState: { status: trade.status },
        afterState: { status: 'draft', reason: errorMsg },
        timestamp: new Date(),
      });
      // Create exception for validation failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'validation');
      throw new Error(errorMsg);
    }
    
    // 2.2. Limit Checks (Trade, Price & Period Limits)
    const limitChecks = await performLimitChecks({
      accountId: trade.accountId,
      quantity: trade.quantity,
      price: trade.price,
      tradeDate: trade.tradeDate,
      settlementDate: trade.settlementDate,
    });
    if (!limitChecks.passed) {
      const failedChecks = limitChecks.checks.filter(c => !c.passed);
      const errorMsg = `Limit checks failed: ${failedChecks.map(c => `${c.type} (limit: ${c.limit}, actual: ${c.actual})`).join(', ')}`;
      await AuditLog.create({
        action: 'trade_validation_failed',
        userId,
        userRole: 'checker',
        ipAddress,
        beforeState: { status: trade.status },
        afterState: { status: 'draft', reason: errorMsg },
        timestamp: new Date(),
      });
      // Create exception for validation failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'validation');
      throw new Error(errorMsg);
    }
    
    // 2.3. Account Status Check (already done above, but ensure it's active)
    if (accountStatusCheck.accountStatus !== 'active') {
      const errorMsg = `Account is not active: ${accountStatusCheck.accountStatus}`;
      await AuditLog.create({
        action: 'trade_validation_failed',
        userId,
        userRole: 'checker',
        ipAddress,
        beforeState: { status: trade.status },
        afterState: { status: 'draft', reason: errorMsg },
        timestamp: new Date(),
      });
      // Create exception for validation failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'validation');
      throw new Error(errorMsg);
    }
    
    // All validation checks passed - update trade status to Validated
    trade.positionCheck = positionCheck;
    trade.accountStatusCheck = accountStatusCheck;
    trade.limitChecks = limitChecks;
    trade.validationErrors = []; // Clear any previous errors
    
    // Update lifecycle
    await updateTradeLifecycle(trade, 'validated', userId, 'Trade validated successfully - all pre-settlement checks passed', ipAddress);
    trade.validatedBy = userId;
    await trade.save();
    
    // Generate settlement instruction (automatic after validation)
    await generateSettlementInstruction(trade);
    
    logger.info('Trade validated', { tradeId, userId });
    
    return trade;
  },

  async matchTrade(tradeId, userId, ipAddress = null) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'validated') {
      throw new Error(`Trade cannot be matched from status: ${trade.status}`);
    }
    
    // Check for external confirmation
    let matched = false;
    if (trade.cscsRef) {
      try {
        const response = await axios.get(`${MOCK_API_BASE}/cscs/settlement-status/${trade.tradeId}`);
        if (response.data.matchingStatus === 'Matched') {
          matched = true;
          trade.cscsStatus = 'matched';
        }
      } catch (error) {
        logger.error('CSCS status check failed', { tradeId, error: error.message });
      }
    } else if (trade.swiftMessageId) {
      try {
        const response = await axios.get(`${MOCK_API_BASE}/swift/confirmation/${trade.swiftMessageId}`);
        if (response.data.settlementStatus === 'Settled') {
          matched = true;
          trade.swiftStatus = 'confirmed';
        }
      } catch (error) {
        logger.error('SWIFT confirmation check failed', { tradeId, error: error.message });
      }
    }
    
    if (!matched) {
      // Simulate matching for demo
      matched = Math.random() > 0.2; // 80% success rate
    }
    
    if (matched) {
      await updateTradeLifecycle(trade, 'matched', userId, 'Trade matched successfully', ipAddress);
      trade.settlementStatus = 'matched';
      await trade.save();
    } else {
      const errorMsg = 'Trade matching failed - no external confirmation received';
      // Create exception for matching failure
      await createTradeException(trade, errorMsg, 'trade_settlement', 'high', 'matching');
      // Update trade status to failed
      await updateTradeLifecycle(trade, 'failed', userId, errorMsg, ipAddress);
      trade.status = 'failed';
      trade.settlementStatus = 'failed';
      await trade.save();
      throw new Error(errorMsg);
    }
    
    logger.info('Trade matched', { tradeId, userId });
    
    return trade;
  },

  async settleTrade(tradeId, userId, ipAddress = null) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'matched') {
      throw new Error(`Trade cannot be settled from status: ${trade.status}`);
    }
    
    // Check if settlement date has passed
    const now = new Date();
    const settlementDate = new Date(trade.settlementDate);
    
    if (settlementDate > now) {
      // Move to settlement_pending
      await updateTradeLifecycle(trade, 'settlement_pending', userId, 'Awaiting settlement date', ipAddress);
      trade.settlementStatus = 'pending';
      await trade.save();
      return trade;
    }
    
    // Check for settlement confirmation
    let settled = false;
    let settlementFailed = false;
    let failureReason = null;
    
    if (trade.cscsRef) {
      try {
        const response = await axios.get(`${MOCK_API_BASE}/cscs/settlement-status/${trade.tradeId}`);
        if (response.data.settlementStatus === 'Settled') {
          settled = true;
          trade.cscsStatus = 'settled';
        } else if (response.data.settlementStatus === 'Failed') {
          settlementFailed = true;
          failureReason = 'CSCS settlement failed';
        }
      } catch (error) {
        logger.error('CSCS settlement check failed', { tradeId, error: error.message });
      }
    } else if (trade.swiftMessageId) {
      try {
        const response = await axios.get(`${MOCK_API_BASE}/swift/confirmation/${trade.swiftMessageId}`);
        if (response.data.settlementStatus === 'Settled') {
          settled = true;
          trade.swiftStatus = 'confirmed';
        } else if (response.data.settlementStatus === 'Failed') {
          settlementFailed = true;
          failureReason = response.data.reasonCode || 'SWIFT settlement failed';
        }
      } catch (error) {
        logger.error('SWIFT settlement check failed', { tradeId, error: error.message });
      }
    }
    
    // Simulate settlement for demo if no external confirmation
    if (!settled && !settlementFailed) {
      settled = Math.random() > 0.15; // 85% success rate
      if (!settled) {
        settlementFailed = true;
        failureReason = 'Insufficient funds or securities';
      }
    }
    
    if (settlementFailed) {
      // Mark as failed and create exception
      await updateTradeLifecycle(trade, 'failed', userId, `Settlement failed: ${failureReason}`, ipAddress);
      trade.settlementStatus = 'failed';
      await trade.save();
      
      await createFailedSettlementException(trade, failureReason);
      
      throw new Error(`Settlement failed: ${failureReason}`);
    }
    
    // Settlement successful - update lifecycle
    await updateTradeLifecycle(trade, 'settled', userId, 'Trade settled successfully', ipAddress);
    trade.settlementStatus = 'settled';
    trade.settledBy = userId;
    await trade.save();
    
    // Post-settlement updates
    try {
      // Update Holding
      await updateHolding(trade);
      
      // Process cash settlement via Flexcube
      await processCashSettlement(trade);
      
      // Post to GL
      await postGLEntry(trade);
      
      // Update instruction status to settled if trade was created from an instruction
      if (trade.instructionId) {
        try {
          const instruction = await Instruction.findOne({ instructionId: trade.instructionId });
          if (instruction) {
            instruction.status = 'settled';
            instruction.completedBy = userId || 'system';
            instruction.history.push({
              status: 'settled',
              userId: userId || 'system',
              timestamp: new Date(),
              notes: `Trade ${trade.tradeId} settled successfully`,
            });
            await instruction.save();
            logger.info('Instruction status updated to settled', { 
              instructionId: trade.instructionId, 
              tradeId 
            });
          }
        } catch (error) {
          logger.error('Failed to update instruction status', { 
            instructionId: trade.instructionId, 
            error: error.message 
          });
          // Don't fail settlement if instruction update fails
        }
      }
      
      // Send notification to client
      await sendSettlementNotification(trade);
      
      logger.info('Trade settled and post-settlement updates completed', { tradeId, userId });
    } catch (error) {
      logger.error('Post-settlement updates failed', { tradeId, error: error.message });
      // Don't fail the settlement if post-updates fail - these can be retried
    }
    
    return trade;
  },

  async closeTrade(tradeId, userId, ipAddress = null) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (trade.status !== 'settled') {
      throw new Error(`Trade cannot be closed from status: ${trade.status}`);
    }
    
    await updateTradeLifecycle(trade, 'closed', userId, 'Trade closed and archived', ipAddress);
    await trade.save();
    
    logger.info('Trade closed', { tradeId, userId });
    
    return trade;
  },

  async updateTrade(tradeId, updates, userId, ipAddress = null) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (['settled', 'closed', 'failed'].includes(trade.status)) {
      throw new Error('Cannot update settled, closed, or failed trade');
    }
    
    const beforeState = { ...trade.toObject() };
    Object.assign(trade, updates);
    trade.updatedAt = new Date();
    await trade.save();
    
    // Log audit
    await AuditLog.create({
      action: 'trade_updated',
      userId,
      userRole: 'maker',
      beforeState,
      afterState: trade.toObject(),
      timestamp: new Date(),
    });
    
    logger.info('Trade updated', { tradeId, userId });
    
    return trade;
  },

  async cancelTrade(tradeId, userId, ipAddress = null) {
    const trade = await Trade.findOne({ tradeId });
    if (!trade) {
      throw new Error('Trade not found');
    }
    
    if (['settled', 'closed'].includes(trade.status)) {
      throw new Error('Cannot cancel settled or closed trade');
    }
    
    await updateTradeLifecycle(trade, 'cancelled', userId, 'Trade cancelled', ipAddress);
    await trade.save();
    
    logger.info('Trade cancelled', { tradeId, userId });
    
    return trade;
  },
};

module.exports = tradeService;
