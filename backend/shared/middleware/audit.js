const AuditLog = require('../models/AuditLog');
const logger = require('../config/logger');

const auditLog = async (req, res, next) => {
  const originalSend = res.send;
  const startTime = Date.now();

  res.send = function (data) {
    const duration = Date.now() - startTime;
    
    // Log the action asynchronously
    setImmediate(async () => {
      try {
        const auditEntry = {
          action: `${req.method} ${req.path}`,
          userId: req.user?.userId || 'anonymous',
          userRole: req.user?.role || 'guest',
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.get('user-agent'),
          requestBody: req.method !== 'GET' ? JSON.stringify(req.body) : null,
          responseStatus: res.statusCode,
          responseTime: duration,
          timestamp: new Date(),
        };

        await AuditLog.create(auditEntry);
      } catch (error) {
        logger.error('Failed to create audit log:', error);
      }
    });

    return originalSend.call(this, data);
  };

  next();
};

module.exports = auditLog;

