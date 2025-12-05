const Instruction = require('../../../shared/models/Instruction');
const Instrument = require('../../../shared/models/Instrument');
const logger = require('../../../shared/config/logger');

const generateInstructionId = () => {
  return `INSTR-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
};

const addHistoryEntry = (instruction, status, userId, notes = '') => {
  instruction.history.push({
    status,
    userId,
    notes,
    timestamp: new Date(),
  });
  instruction.status = status;
  instruction.updatedAt = new Date();
};

const instructionService = {
  async getInstructions({ status, priority, clientId, createdBy, page = 1, limit = 50 }) {
    const query = {};

    if (status && status !== 'all') {
      // Handle status filter - support both single status and array
      if (typeof status === 'object' && status.$in) {
        query.status = status;
      } else {
        query.status = status;
      }
    } else {
      // Default: show pending, approved, and rejected for staff portal
      query.status = { $in: ['pending_approval', 'submitted', 'pending', 'approved', 'rejected'] };
    }
    if (priority) {
      query.priority = priority;
    }
    if (clientId) {
      query.clientId = clientId;
    }
    if (createdBy) {
      query.createdBy = createdBy;
    }

    const skip = (page - 1) * limit;

    const [instructions, total] = await Promise.all([
      Instruction.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Instruction.countDocuments(query),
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

  async getInstructionById(instructionId) {
    return Instruction.findOne({ instructionId });
  },

  async createInstruction(data) {
    const instructionId = generateInstructionId();
    let instrumentName = data.instrumentName;

    if (!instrumentName && data.isin) {
      const instrument = await Instrument.findOne({ isin: data.isin });
      instrumentName = instrument?.instrumentName;
    }

    const instruction = new Instruction({
      instructionId,
      ...data,
      instrumentName,
      status: 'draft',
      history: [{
        status: 'draft',
        userId: data.createdBy,
        notes: 'Instruction created',
      }],
    });

    await instruction.save();
    logger.info('Instruction created', { instructionId, clientId: data.clientId });
    return instruction;
  },

  async submitInstruction(instructionId, userId, comments) {
    const instruction = await Instruction.findOne({ instructionId });
    
    if (!instruction) {
      throw new Error('Instruction not found');
    }

    if (!['draft', 'rejected'].includes(instruction.status)) {
      throw new Error('Only draft or rejected instructions can be submitted');
    }

    instruction.status = 'pending_approval'; // Set to pending_approval for staff portal
    instruction.makerComments = comments;
    instruction.submittedBy = userId;
    instruction.history.push({
      status: 'submitted',
      userId,
      notes: 'Instruction submitted',
      timestamp: new Date(),
    });
    addHistoryEntry(instruction, 'pending_approval', userId, 'Instruction submitted for approval');

    await instruction.save();
    logger.info('Instruction submitted', { instructionId, userId });
    return instruction;
  },

  async approveInstruction(instructionId, userId, comments) {
    const instruction = await Instruction.findOne({ instructionId });
    if (!instruction) {
      throw new Error('Instruction not found');
    }

    if (!['pending_approval', 'submitted'].includes(instruction.status)) {
      throw new Error('Only pending instructions can be approved');
    }

    instruction.checkerComments = comments;
    instruction.approvedBy = userId;
    addHistoryEntry(instruction, 'approved', userId, 'Instruction approved');

    await instruction.save();
    logger.info('Instruction approved', { instructionId, userId });
    return instruction;
  },

  async rejectInstruction(instructionId, userId, reason) {
    const instruction = await Instruction.findOne({ instructionId });
    if (!instruction) {
      throw new Error('Instruction not found');
    }

    if (!['pending_approval', 'submitted'].includes(instruction.status)) {
      throw new Error('Only pending instructions can be rejected');
    }

    instruction.rejectionReason = reason;
    instruction.checkerComments = reason;
    instruction.approvedBy = undefined;
    addHistoryEntry(instruction, 'rejected', userId, 'Instruction rejected');

    await instruction.save();
    logger.info('Instruction rejected', { instructionId, userId });
    return instruction;
  },

  async completeInstruction(instructionId, userId) {
    const instruction = await Instruction.findOne({ instructionId });
    if (!instruction) {
      throw new Error('Instruction not found');
    }

    if (!['approved'].includes(instruction.status)) {
      throw new Error('Only approved instructions can be completed');
    }

    instruction.completedBy = userId;
    addHistoryEntry(instruction, 'completed', userId, 'Instruction completed');

    await instruction.save();
    logger.info('Instruction completed', { instructionId, userId });
    return instruction;
  },
};

module.exports = instructionService;


