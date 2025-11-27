const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const reportService = require('../services/reportService');
const logger = require('../../../shared/config/logger');

// Get report types
router.get('/types', authenticate, async (req, res) => {
  try {
    const types = reportService.getReportTypes();
    res.json(types);
  } catch (error) {
    logger.error('Error fetching report types:', error);
    res.status(500).json({ error: error.message });
  }
});

// Dashboard summary
router.get('/dashboard/summary', authenticate, async (req, res) => {
  try {
    const summary = await reportService.getDashboardSummary();
    res.json(summary);
  } catch (error) {
    logger.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate report
router.post(
  '/generate',
  authenticate,
  authorize('admin', 'checker', 'viewer'),
  async (req, res) => {
    try {
      const { reportType, filters, format = 'json' } = req.body;
      const report = await reportService.generateReport(reportType, filters, format, req.user);
      res.json(report);
    } catch (error) {
      logger.error('Error generating report:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Get KPIs
router.get('/kpis', authenticate, async (req, res) => {
  try {
    const { type } = req.query;
    const kpis = await reportService.getKPIs(type);
    res.json(kpis);
  } catch (error) {
    logger.error('Error fetching KPIs:', error);
    res.status(500).json({ error: error.message });
  }
});

// Schedule report
router.post(
  '/schedule',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { reportType, filters, schedule, recipients } = req.body;
      const scheduled = await reportService.scheduleReport(reportType, filters, schedule, recipients, req.user.userId);
      res.json(scheduled);
    } catch (error) {
      logger.error('Error scheduling report:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

