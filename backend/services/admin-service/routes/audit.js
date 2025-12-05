const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const auditService = require('../services/auditService');
const logger = require('../../../shared/config/logger');

// Get audit logs
router.get('/', authenticate, authorize('admin', 'checker'), async (req, res) => {
  try {
    const { userId, action, startDate, endDate, page = 1, limit = 100 } = req.query;
    const logs = await auditService.getAuditLogs({
      userId,
      action,
      startDate,
      endDate,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(logs);
  } catch (error) {
    logger.error('Error fetching audit logs:', error);
    res.status(500).json({ error: error.message });
  }
});

// Export audit logs
router.post(
  '/export',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const { format, filters } = req.body;
      const exportData = await auditService.exportLogs(format, filters);
      res.json(exportData);
    } catch (error) {
      logger.error('Error exporting audit logs:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

