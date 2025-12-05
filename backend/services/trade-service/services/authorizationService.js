const Instruction = require('../../../shared/models/Instruction');
const Trade = require('../../../shared/models/Trade');
const AuditLog = require('../../../shared/models/AuditLog');
const Account = require('../../../shared/models/Account');
const logger = require('../../../shared/config/logger');
const tradeService = require('./tradeService');

const authorizationService = {
  // Get all pending authorizations (instructions that need approval)
  async getPendingAuthorizations({ page = 1, limit = 50 }) {
    const query = {
      status: 'pending_approval', // Only show pending_approval status
    };
    
    const skip = (page - 1) * limit;
    
    const [instructions, total] = await Promise.all([
      Instruction.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Instruction.countDocuments(query),
    ]);
    
    return {
      authorizations: instructions.map(inst => {
        // Determine maker: for client instructions, show clientId; for staff-initiated, show submittedBy/createdBy
        const maker = inst.clientId || inst.submittedBy || inst.createdBy || 'N/A';
        const module = 'Client Instruction Module';
        const action = 'Instruction Approval';
        
        return {
          id: inst.instructionId,
          type: 'client_instruction',
          instructionId: inst.instructionId,
          clientId: inst.clientId,
          maker, // The user/client that initiated the request
          module, // Module where request originated
          action, // Action name
          instructionType: inst.instructionType,
          isin: inst.isin,
          instrumentName: inst.instrumentName,
          quantity: inst.quantity,
          price: inst.price,
          amount: inst.amount,
          settlementDate: inst.settlementDate,
          priority: inst.priority,
          status: inst.status,
          createdAt: inst.createdAt,
          submittedBy: inst.submittedBy,
          createdBy: inst.createdBy,
          makerComments: inst.makerComments,
          attachments: inst.attachments,
          history: inst.history,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Get authorization by ID
  async getAuthorizationById(authorizationId, type = 'client_instruction') {
    if (type === 'client_instruction') {
      return Instruction.findOne({ instructionId: authorizationId });
    }
    throw new Error('Unknown authorization type');
  },

  // Approve client instruction and create trade
  async approveClientInstruction(instructionId, userId, userRole, comments, ipAddress) {
    const instruction = await Instruction.findOne({ instructionId });
    
    if (!instruction) {
      throw new Error('Instruction not found');
    }
    
    if (instruction.status !== 'pending_approval') {
      throw new Error(`Instruction cannot be approved. Current status: ${instruction.status}`);
    }
    
    // Find account for the client
    const account = await Account.findOne({ 
      clientId: instruction.clientId,
      accountType: 'securities',
      accountStatus: 'active',
    });
    
    if (!account) {
      throw new Error(`No active securities account found for client ${instruction.clientId}`);
    }
    
    // Create trade from approved instruction
    const tradeData = {
      accountId: account.accountId,
      clientId: instruction.clientId,
      portfolioId: instruction.portfolioId,
      subAccountId: instruction.subAccountId,
      isin: instruction.isin,
      tradeType: instruction.instructionType, // buy or sell
      tradeDate: new Date(),
      settlementDate: instruction.settlementDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // T+2 default
      quantity: instruction.quantity,
      price: instruction.price || 0, // Market price if not specified
      counterpartyId: null, // Will be set during trade capture
      createdBy: userId,
      instructionId: instruction.instructionId, // Link trade to instruction
    };
    
    // Create trade in draft status
    const trade = await tradeService.createTrade(tradeData);
    
    // Update instruction status
    instruction.status = 'approved';
    instruction.approvedBy = userId;
    instruction.checkerComments = comments || 'Instruction approved and trade created';
    instruction.history.push({
      status: 'approved',
      userId,
      timestamp: new Date(),
      notes: `Approved by ${userRole}. Trade created: ${trade.tradeId}`,
    });
    
    await instruction.save();
    
    // Log audit
    await AuditLog.create({
      action: 'instruction_approved',
      userId,
      userRole,
      ipAddress,
      beforeState: { status: instruction.status, instructionId },
      afterState: { status: 'approved', tradeId: trade.tradeId },
      timestamp: new Date(),
    });
    
    logger.info('Client instruction approved and trade created', { 
      instructionId, 
      tradeId: trade.tradeId, 
      userId 
    });
    
    return {
      instruction,
      trade,
    };
  },

  // Reject client instruction
  async rejectClientInstruction(instructionId, userId, userRole, rejectionReason, ipAddress) {
    const instruction = await Instruction.findOne({ instructionId });
    
    if (!instruction) {
      throw new Error('Instruction not found');
    }
    
    if (instruction.status !== 'pending_approval') {
      throw new Error(`Instruction cannot be rejected. Current status: ${instruction.status}`);
    }
    
    // Update instruction status
    instruction.status = 'rejected';
    instruction.rejectionReason = rejectionReason;
    instruction.checkerComments = rejectionReason;
    instruction.history.push({
      status: 'rejected',
      userId,
      timestamp: new Date(),
      notes: `Rejected by ${userRole}: ${rejectionReason}`,
    });
    
    await instruction.save();
    
    // Log audit
    await AuditLog.create({
      action: 'instruction_rejected',
      userId,
      userRole,
      ipAddress,
      beforeState: { status: instruction.status, instructionId },
      afterState: { status: 'rejected', reason: rejectionReason },
      timestamp: new Date(),
    });
    
    logger.info('Client instruction rejected', { instructionId, userId, reason: rejectionReason });
    
    return instruction;
  },
};

module.exports = authorizationService;

