const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const corporateActionService = require('../services/corporateActionService');
const logger = require('../../../shared/config/logger');

// Get all corporate actions
router.get('/', authenticate, async (req, res) => {
  try {
    const { isin, actionType, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    const actions = await corporateActionService.getCorporateActions({
      isin,
      actionType,
      status,
      startDate,
      endDate,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(actions);
  } catch (error) {
    logger.error('Error fetching corporate actions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get corporate action by ID
router.get('/:actionId', authenticate, async (req, res) => {
  try {
    const action = await corporateActionService.getCorporateActionById(req.params.actionId);
    if (!action) {
      return res.status(404).json({ error: 'Corporate action not found' });
    }
    res.json(action);
  } catch (error) {
    logger.error('Error fetching corporate action:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create corporate action
router.post(
  '/',
  authenticate,
  authorize('admin', 'maker'),
  [
    body('isin').notEmpty().withMessage('ISIN is required'),
    body('actionType').isIn(['dividend', 'bonus', 'rights', 'split', 'merger', 'acquisition', 'delisting']).withMessage('Invalid action type'),
    body('announcementDate').isISO8601().withMessage('Valid announcement date is required'),
    body('exDate').isISO8601().withMessage('Valid ex-date is required'),
    body('recordDate').isISO8601().withMessage('Valid record date is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const action = await corporateActionService.createCorporateAction({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(action);
    } catch (error) {
      logger.error('Error creating corporate action:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Fetch corporate actions from external sources
router.post(
  '/fetch-external',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const { source, date } = req.body;
      const result = await corporateActionService.fetchExternalActions(source, date);
      res.json(result);
    } catch (error) {
      logger.error('Error fetching external corporate actions:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Calculate entitlements
router.post(
  '/:actionId/calculate-entitlements',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const action = await corporateActionService.calculateEntitlements(req.params.actionId);
      res.json(action);
    } catch (error) {
      logger.error('Error calculating entitlements:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Notify clients
router.post(
  '/:actionId/notify-clients',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const result = await corporateActionService.notifyClients(req.params.actionId);
      res.json(result);
    } catch (error) {
      logger.error('Error notifying clients:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Update corporate action
router.put(
  '/:actionId',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const action = await corporateActionService.updateCorporateAction(req.params.actionId, req.body, req.user.userId);
      res.json(action);
    } catch (error) {
      logger.error('Error updating corporate action:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

