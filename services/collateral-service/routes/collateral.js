const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const collateralService = require('../services/collateralService');
const logger = require('../../../shared/config/logger');

// Get all liens
router.get('/', authenticate, async (req, res) => {
  try {
    const { clientId, status, page = 1, limit = 50 } = req.query;
    const liens = await collateralService.getLiens({
      clientId,
      status,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(liens);
  } catch (error) {
    logger.error('Error fetching liens:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get lien by ID
router.get('/:lienId', authenticate, async (req, res) => {
  try {
    const lien = await collateralService.getLienById(req.params.lienId);
    if (!lien) {
      return res.status(404).json({ error: 'Lien not found' });
    }
    res.json(lien);
  } catch (error) {
    logger.error('Error fetching lien:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create lien
router.post(
  '/',
  authenticate,
  authorize('admin', 'maker'),
  [
    body('clientId').notEmpty().withMessage('Client ID is required'),
    body('isin').notEmpty().withMessage('ISIN is required'),
    body('quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be positive'),
    body('instructionType').isIn(['pledge', 'release', 'adjust']).withMessage('Invalid instruction type'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const lien = await collateralService.createLien({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(lien);
    } catch (error) {
      logger.error('Error creating lien:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Approve lien
router.post(
  '/:lienId/approve',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const lien = await collateralService.approveLien(req.params.lienId, req.user.userId);
      res.json(lien);
    } catch (error) {
      logger.error('Error approving lien:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Release lien
router.post(
  '/:lienId/release',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const lien = await collateralService.releaseLien(req.params.lienId, req.user.userId);
      res.json(lien);
    } catch (error) {
      logger.error('Error releasing lien:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Get dashboard
router.get('/dashboard/summary', authenticate, async (req, res) => {
  try {
    const summary = await collateralService.getDashboardSummary();
    res.json(summary);
  } catch (error) {
    logger.error('Error fetching dashboard:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

