const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const incomeService = require('../services/incomeService');
const logger = require('../../../shared/config/logger');

// Get income records
router.get('/', authenticate, async (req, res) => {
  try {
    const { clientId, startDate, endDate, page = 1, limit = 50 } = req.query;
    const income = await incomeService.getIncomeRecords({
      clientId,
      startDate,
      endDate,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(income);
  } catch (error) {
    logger.error('Error fetching income records:', error);
    res.status(500).json({ error: error.message });
  }
});

// Calculate income from corporate actions
router.post(
  '/calculate',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const { actionId } = req.body;
      const result = await incomeService.calculateIncomeFromAction(actionId);
      res.json(result);
    } catch (error) {
      logger.error('Error calculating income:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Process withholding tax
router.post(
  '/process-tax',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { incomeId, taxRate } = req.body;
      const result = await incomeService.processWithholdingTax(incomeId, taxRate);
      res.json(result);
    } catch (error) {
      logger.error('Error processing tax:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Generate GL postings
router.post(
  '/generate-gl',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { period } = req.body;
      const result = await incomeService.generateGLPostings(period);
      res.json(result);
    } catch (error) {
      logger.error('Error generating GL postings:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

