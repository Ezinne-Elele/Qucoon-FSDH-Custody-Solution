const SettlementInstruction = require('../../../shared/models/SettlementInstruction');
const Trade = require('../../../shared/models/Trade');
const AuditLog = require('../../../shared/models/AuditLog');
const logger = require('../../../shared/config/logger');
const axios = require('axios');

const MOCK_API_BASE = process.env.MOCK_INTEGRATIONS_URL || 'http://localhost:3007';

const settlementInstructionService = {
  // Get all settlement instructions (with filters)
  async getSettlementInstructions({ status, instructionType, page = 1, limit = 50 }) {
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (instructionType) {
      query.instructionType = instructionType;
    }
    
    const skip = (page - 1) * limit;
    
    const [instructions, total] = await Promise.all([
      SettlementInstruction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      SettlementInstruction.countDocuments(query),
    ]);
    
    return {
      instructions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Get settlement instruction by ID
  async getSettlementInstructionById(instructionId) {
    return SettlementInstruction.findOne({ instructionId });
  },

  // Get settlement instructions by trade ID
  async getSettlementInstructionsByTradeId(tradeId) {
    return SettlementInstruction.find({ tradeId }).sort({ createdAt: -1 });
  },

  // Update instruction status when matched by CSD
  async markAsMatched(instructionId, matchedAt) {
    const instruction = await SettlementInstruction.findOne({ instructionId });
    
    if (!instruction) {
      throw new Error('Settlement instruction not found');
    }
    
    if (instruction.status !== 'pending') {
      throw new Error(`Instruction cannot be matched. Current status: ${instruction.status}`);
    }
    
    instruction.status = 'matched';
    instruction.matchedAt = matchedAt || new Date();
    instruction.authorizationHistory.push({
      action: 'matched',
      userId: 'system',
      userRole: 'system',
      timestamp: new Date(),
      comments: 'Matched by CSD',
    });
    
    await instruction.save();
    
    // Update trade status from validated to matched
    const trade = await Trade.findOne({ tradeId: instruction.tradeId });
    if (trade && trade.status === 'validated') {
      trade.status = 'matched';
      if (instruction.cscsRef) {
        trade.cscsStatus = 'matched';
      }
      if (instruction.swiftMessageId) {
        trade.swiftStatus = 'confirmed';
      }
      await trade.save();
      
      logger.info('Trade status updated to matched', { tradeId: instruction.tradeId });
    }
    
    logger.info('Settlement instruction matched', { instructionId });
    
    return instruction;
  },

  // Update instruction status when settled
  async markAsSettled(instructionId, settledAt) {
    const instruction = await SettlementInstruction.findOne({ instructionId });
    
    if (!instruction) {
      throw new Error('Settlement instruction not found');
    }
    
    instruction.status = 'settled';
    instruction.settledAt = settledAt || new Date();
    instruction.authorizationHistory.push({
      action: 'settled',
      userId: 'system',
      userRole: 'system',
      timestamp: new Date(),
      comments: 'Settled by CSD',
    });
    
    await instruction.save();
    
    logger.info('Settlement instruction settled', { instructionId });
    
    return instruction;
  },
};

module.exports = settlementInstructionService;

