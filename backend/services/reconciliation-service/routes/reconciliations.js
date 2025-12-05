const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const reconciliationService = require('../services/reconciliationService');
const logger = require('../../../shared/config/logger');

// Get all reconciliations
router.get('/', authenticate, async (req, res) => {
  try {
    const { type, source, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    const reconciliations = await reconciliationService.getReconciliations({
      type,
      source,
      status,
      startDate,
      endDate,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(reconciliations);
  } catch (error) {
    logger.error('Error fetching reconciliations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get reconciliation by ID
router.get('/:reconciliationId', authenticate, async (req, res) => {
  try {
    const reconciliation = await reconciliationService.getReconciliationById(req.params.reconciliationId);
    if (!reconciliation) {
      return res.status(404).json({ error: 'Reconciliation not found' });
    }
    res.json(reconciliation);
  } catch (error) {
    logger.error('Error fetching reconciliation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Import reconciliation file
router.post(
  '/import',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const { source, fileData, reconciliationDate } = req.body;
      const reconciliation = await reconciliationService.importReconciliationFile({
        source,
        fileData,
        reconciliationDate,
        createdBy: req.user.userId,
      });
      res.status(201).json(reconciliation);
    } catch (error) {
      logger.error('Error importing reconciliation:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Process reconciliation
router.post(
  '/:reconciliationId/process',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const reconciliation = await reconciliationService.processReconciliation(req.params.reconciliationId);
      res.json(reconciliation);
    } catch (error) {
      logger.error('Error processing reconciliation:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Generate reconciliation report
router.post(
  '/:reconciliationId/generate-report',
  authenticate,
  authorize('admin', 'checker', 'viewer'),
  async (req, res) => {
    try {
      const report = await reconciliationService.generateReport(req.params.reconciliationId);
      res.json(report);
    } catch (error) {
      logger.error('Error generating report:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

