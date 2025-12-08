const Exception = require('../../../shared/models/Exception');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateExceptionId = () => {
  return `EXC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const calculateSLA = (severity) => {
  const slaHours = {
    critical: 2,
    high: 8,
    medium: 24,
    low: 72,
  };
  
  const targetTime = new Date();
  targetTime.setHours(targetTime.getHours() + (slaHours[severity] || 24));
  
  return targetTime;
};

const exceptionService = {
  async getExceptions({ category, status, severity, assignedTo, page, limit }) {
    const query = {};
    
    if (category) query.category = category;
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (assignedTo) query.assignedTo = assignedTo;
    
    const skip = (page - 1) * limit;
    
    const [exceptions, total] = await Promise.all([
      Exception.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Exception.countDocuments(query),
    ]);
    
    return {
      exceptions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getExceptionById(exceptionId) {
    return Exception.findOne({ exceptionId });
  },

  async createException(exceptionData) {
    const exception = new Exception({
      exceptionId: generateExceptionId(),
      ...exceptionData,
      status: 'open',
      sla: {
        targetResolutionTime: calculateSLA(exceptionData.severity || 'medium'),
      },
    });
    
    // Auto-assign based on rules (mock)
    if (!exception.assignedTo) {
      exception.assignedTo = this.autoAssignException(exception);
    }
    
    exception.history.push({
      action: 'created',
      userId: exceptionData.createdBy || 'system',
      timestamp: new Date(),
      notes: 'Exception created',
    });
    
    await exception.save();
    
    logger.info('Exception created', { exceptionId: exception.exceptionId, category: exception.category });
    
    return exception;
  },

  autoAssignException(exception) {
    // Mock auto-assignment logic
    const assignmentRules = {
      trade_settlement: 'settlement-team',
      reconciliation: 'reconciliation-team',
      corporate_action: 'corp-actions-team',
      billing: 'billing-team',
      system: 'it-team',
      security: 'security-team',
    };
    
    return assignmentRules[exception.category] || 'operations-team';
  },

  async assignException(exceptionId, assignedTo, userId) {
    const exception = await Exception.findOne({ exceptionId });
    if (!exception) {
      throw new Error('Exception not found');
    }
    
    if (exception.status === 'resolved') {
      throw new Error('Cannot assign resolved exception');
    }
    
    exception.assignedTo = assignedTo;
    // Keep status as 'open' when assigned (status only changes to resolved or escalated)
    
    exception.history.push({
      action: 'assigned',
      userId,
      timestamp: new Date(),
      notes: `Assigned to ${assignedTo}`,
    });
    
    await exception.save();
    
    logger.info('Exception assigned', { exceptionId, assignedTo, userId });
    
    return exception;
  },

  async escalateException(exceptionId, userId, reason) {
    const exception = await Exception.findOne({ exceptionId });
    if (!exception) {
      throw new Error('Exception not found');
    }
    
    if (exception.status === 'resolved') {
      throw new Error('Cannot escalate resolved exception');
    }
    
    exception.status = 'escalated';
    exception.escalationLevel = (exception.escalationLevel || 0) + 1;
    
    exception.history.push({
      action: 'escalated',
      userId,
      timestamp: new Date(),
      notes: reason || `Exception escalated to level ${exception.escalationLevel}`,
    });
    
    await exception.save();
    
    logger.info('Exception escalated', { exceptionId, escalationLevel: exception.escalationLevel, userId });
    
    return exception;
  },

  async resolveException(exceptionId, rootCause, resolution, userId) {
    const exception = await Exception.findOne({ exceptionId });
    if (!exception) {
      throw new Error('Exception not found');
    }
    
    if (!rootCause || !resolution) {
      throw new Error('Root cause and resolution are required');
    }
    
    exception.rootCause = rootCause;
    exception.resolution = resolution;
    exception.resolvedBy = userId;
    exception.status = 'resolved';
    exception.sla.actualResolutionTime = new Date();
    
    // Check if SLA breached
    if (exception.sla.targetResolutionTime && exception.sla.actualResolutionTime > exception.sla.targetResolutionTime) {
      exception.sla.breached = true;
    }
    
    exception.history.push({
      action: 'resolved',
      userId,
      timestamp: new Date(),
      notes: `Resolved: ${resolution}`,
    });
    
    await exception.save();
    
    logger.info('Exception resolved', { exceptionId, userId });
    
    return exception;
  },

  async getDashboardSummary() {
    const [open, resolved, escalated] = await Promise.all([
      Exception.countDocuments({ status: 'open' }),
      Exception.countDocuments({ status: 'resolved' }),
      Exception.countDocuments({ status: 'escalated' }),
    ]);
    
    const byCategory = await Exception.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    
    const bySeverity = await Exception.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]);
    
    const slaBreached = await Exception.countDocuments({
      'sla.breached': true,
      status: { $ne: 'resolved' },
    });
    
    return {
      summary: {
        open,
        resolved,
        escalated,
        total: open + resolved + escalated,
        slaBreached,
      },
      byCategory: byCategory.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      bySeverity: bySeverity.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
    };
  },
};

module.exports = exceptionService;

