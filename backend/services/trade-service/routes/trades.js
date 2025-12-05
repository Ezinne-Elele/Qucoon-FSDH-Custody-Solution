const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const tradeService = require('../services/tradeService');
const logger = require('../../../shared/config/logger');

// Get all trades
router.get('/', authenticate, async (req, res) => {
  try {
    const { clientId, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    const trades = await tradeService.getTrades({
      clientId,
      status,
      startDate,
      endDate,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(trades);
  } catch (error) {
    logger.error('Error fetching trades:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get trade by ID
router.get('/:tradeId', authenticate, async (req, res) => {
  try {
    const trade = await tradeService.getTradeById(req.params.tradeId);
    if (!trade) {
      return res.status(404).json({ error: 'Trade not found' });
    }
    res.json(trade);
  } catch (error) {
    logger.error('Error fetching trade:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new trade
router.post(
  '/',
  authenticate,
  authorize('maker', 'admin'),
  [
    body('accountId').notEmpty().withMessage('Account ID is required'),
    body('clientId').notEmpty().withMessage('Client ID is required'),
    body('isin').notEmpty().withMessage('ISIN is required'),
    body('tradeDate').isISO8601().withMessage('Valid trade date is required'),
    body('settlementDate').isISO8601().withMessage('Valid settlement date is required'),
    body('tradeType').isIn(['buy', 'sell']).withMessage('Trade type must be buy or sell'),
    body('quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be positive'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be positive'),
    body('counterparty').notEmpty().withMessage('Counterparty is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const trade = await tradeService.createTrade({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(trade);
    } catch (error) {
      logger.error('Error creating trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Validate trade
router.post(
  '/:tradeId/validate',
  authenticate,
  authorize('maker', 'checker', 'admin'),
  async (req, res) => {
    try {
      const trade = await tradeService.validateTrade(req.params.tradeId, req.user.userId, req.ip);
      res.json(trade);
    } catch (error) {
      logger.error('Error validating trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Match trade
router.post(
  '/:tradeId/match',
  authenticate,
  authorize('checker', 'admin'),
  async (req, res) => {
    try {
      const trade = await tradeService.matchTrade(req.params.tradeId, req.user.userId, req.ip);
      res.json(trade);
    } catch (error) {
      logger.error('Error matching trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Settle trade
router.post(
  '/:tradeId/settle',
  authenticate,
  authorize('checker', 'admin'),
  async (req, res) => {
    try {
      const trade = await tradeService.settleTrade(req.params.tradeId, req.user.userId, req.ip);
      res.json(trade);
    } catch (error) {
      logger.error('Error settling trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Close trade
router.post(
  '/:tradeId/close',
  authenticate,
  authorize('checker', 'admin'),
  async (req, res) => {
    try {
      const trade = await tradeService.closeTrade(req.params.tradeId, req.user.userId, req.ip);
      res.json(trade);
    } catch (error) {
      logger.error('Error closing trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Update trade
router.put(
  '/:tradeId',
  authenticate,
  authorize('maker', 'admin'),
  async (req, res) => {
    try {
      const trade = await tradeService.updateTrade(req.params.tradeId, req.body, req.user.userId);
      res.json(trade);
    } catch (error) {
      logger.error('Error updating trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Cancel trade
router.post(
  '/:tradeId/cancel',
  authenticate,
  authorize('checker', 'admin'),
  async (req, res) => {
    try {
      const trade = await tradeService.cancelTrade(req.params.tradeId, req.user.userId);
      res.json(trade);
    } catch (error) {
      logger.error('Error cancelling trade:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

