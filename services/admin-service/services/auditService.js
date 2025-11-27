const AuditLog = require('../../../shared/models/AuditLog');
const logger = require('../../../shared/config/logger');

const auditService = {
  async getAuditLogs({ userId, action, startDate, endDate, page, limit }) {
    const query = {};
    
    if (userId) query.userId = userId;
    if (action) query.action = { $regex: action, $options: 'i' };
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [logs, total] = await Promise.all([
      AuditLog.find(query).sort({ timestamp: -1 }).skip(skip).limit(limit),
      AuditLog.countDocuments(query),
    ]);
    
    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async exportLogs(format, filters) {
    const query = {};
    
    if (filters?.userId) query.userId = filters.userId;
    if (filters?.startDate || filters?.endDate) {
      query.timestamp = {};
      if (filters.startDate) query.timestamp.$gte = new Date(filters.startDate);
      if (filters.endDate) query.timestamp.$lte = new Date(filters.endDate);
    }
    
    const logs = await AuditLog.find(query).sort({ timestamp: -1 }).limit(10000);
    
    // Format conversion (mock)
    if (format === 'csv') {
      const csv = logs.map(log => 
        `${log.timestamp},${log.userId},${log.action},${log.responseStatus}`
      ).join('\n');
      
      return {
        format: 'csv',
        data: csv,
        filename: `audit-logs-${Date.now()}.csv`,
      };
    } else if (format === 'json') {
      return {
        format: 'json',
        data: logs,
        filename: `audit-logs-${Date.now()}.json`,
      };
    }
    
    throw new Error(`Unsupported format: ${format}`);
  },
};

module.exports = auditService;

