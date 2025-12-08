const Instruction = require('../../../shared/models/Instruction');
const Trade = require('../../../shared/models/Trade');
const AuditLog = require('../../../shared/models/AuditLog');
const Account = require('../../../shared/models/Account');
const AccountClosureRequest = require('../../../shared/models/AccountClosureRequest');
const Client = require('../../../shared/models/Client');
const logger = require('../../../shared/config/logger');
const tradeService = require('./tradeService');

const authorizationService = {
  // Get all pending authorizations (instructions and account closures that need approval)
  async getPendingAuthorizations({ page = 1, limit = 50 }) {
    const skip = (page - 1) * limit;
    
    // Get pending instructions
    const [instructions, instructionCount] = await Promise.all([
      Instruction.find({ status: 'pending_approval' })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Instruction.countDocuments({ status: 'pending_approval' }),
    ]);
    
    // Get pending account closure requests
    const [closureRequests, closureCount] = await Promise.all([
      AccountClosureRequest.find({ status: 'pending_approval' })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AccountClosureRequest.countDocuments({ status: 'pending_approval' }),
    ]);
    
    // Combine and sort by creation date
    const allAuthorizations = [
      ...instructions.map(inst => {
        const maker = inst.clientId || inst.submittedBy || inst.createdBy || 'N/A';
        return {
          id: inst.instructionId,
          type: 'client_instruction',
          instructionId: inst.instructionId,
          clientId: inst.clientId,
          maker,
          module: 'Client Instruction Module',
          action: 'Instruction Approval',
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
      ...closureRequests.map(req => ({
        id: req.requestId,
        type: 'account_closure',
        requestId: req.requestId,
        clientId: req.clientId,
        clientName: req.clientName,
        maker: req.requestedByUsername || req.requestedBy,
        module: 'Client Account Management',
        action: 'Account Closure Approval',
        status: req.status,
        reason: req.reason,
        createdAt: req.createdAt,
        requestedBy: req.requestedBy,
        requestedByUsername: req.requestedByUsername,
        checkerComments: req.checkerComments,
        history: req.history,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const total = instructionCount + closureCount;
    
    return {
      authorizations: allAuthorizations.slice(0, limit),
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
    if (type === 'account_closure') {
      return AccountClosureRequest.findOne({ requestId: authorizationId });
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

  // Approve account closure request
  async approveAccountClosure(requestId, userId, userRole, comments, ipAddress) {
    const request = await AccountClosureRequest.findOne({ requestId });
    
    if (!request) {
      throw new Error('Account closure request not found');
    }
    
    if (request.status !== 'pending_approval') {
      throw new Error(`Account closure cannot be approved. Current status: ${request.status}`);
    }
    
    // Update client status to closed
    const client = await Client.findOne({ clientId: request.clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    client.status = 'closed';
    await client.save();
    
    // Update request status
    request.status = 'approved';
    request.approvedBy = userId;
    request.checkerComments = comments || 'Account closure approved';
    request.history.push({
      status: 'approved',
      userId,
      timestamp: new Date(),
      notes: `Approved by ${userRole}: ${comments || 'Account closure approved'}`,
    });
    await request.save();
    
    // Log audit
    await AuditLog.create({
      action: 'account_closure_approved',
      userId,
      userRole,
      ipAddress,
      beforeState: { status: request.status, requestId, clientId: request.clientId },
      afterState: { status: 'approved', clientStatus: 'closed' },
      timestamp: new Date(),
    });
    
    logger.info('Account closure approved', { requestId, clientId: request.clientId, userId });
    
    return { request, client };
  },

  // Reject account closure request
  async rejectAccountClosure(requestId, userId, userRole, rejectionReason, ipAddress) {
    const request = await AccountClosureRequest.findOne({ requestId });
    
    if (!request) {
      throw new Error('Account closure request not found');
    }
    
    if (request.status !== 'pending_approval') {
      throw new Error(`Account closure cannot be rejected. Current status: ${request.status}`);
    }
    
    // Update client status back to active
    const client = await Client.findOne({ clientId: request.clientId });
    if (client && client.status === 'pending_closure') {
      client.status = 'active';
      await client.save();
    }
    
    // Update request status
    request.status = 'rejected';
    request.rejectedBy = userId;
    request.rejectionReason = rejectionReason;
    request.checkerComments = rejectionReason;
    request.history.push({
      status: 'rejected',
      userId,
      timestamp: new Date(),
      notes: `Rejected by ${userRole}: ${rejectionReason}`,
    });
    await request.save();
    
    // Log audit
    await AuditLog.create({
      action: 'account_closure_rejected',
      userId,
      userRole,
      ipAddress,
      beforeState: { status: request.status, requestId, clientId: request.clientId },
      afterState: { status: 'rejected', reason: rejectionReason },
      timestamp: new Date(),
    });
    
    logger.info('Account closure rejected', { requestId, clientId: request.clientId, userId, reason: rejectionReason });
    
    return { request, client };
  },
};

module.exports = authorizationService;

