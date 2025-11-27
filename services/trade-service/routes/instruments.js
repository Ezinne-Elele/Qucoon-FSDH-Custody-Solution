const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const instrumentService = require('../services/instrumentService');
const logger = require('../../../shared/config/logger');

// Get all instruments
router.get('/', authenticate, async (req, res) => {
  try {
    const { type, market, isActive, page = 1, limit = 50 } = req.query;
    const instruments = await instrumentService.getInstruments({
      type,
      market,
      isActive: isActive === 'true',
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(instruments);
  } catch (error) {
    logger.error('Error fetching instruments:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get instrument by ISIN
router.get('/:isin', authenticate, async (req, res) => {
  try {
    const instrument = await instrumentService.getInstrumentByISIN(req.params.isin);
    if (!instrument) {
      return res.status(404).json({ error: 'Instrument not found' });
    }
    res.json(instrument);
  } catch (error) {
    logger.error('Error fetching instrument:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create instrument
router.post(
  '/',
  authenticate,
  authorize('admin', 'maker'),
  [
    body('isin').isLength({ min: 12, max: 12 }).withMessage('ISIN must be 12 characters'),
    body('instrumentName').notEmpty().withMessage('Instrument name is required'),
    body('instrumentType').isIn(['equity', 'bond', 'commodity', 'derivative', 'alternative']).withMessage('Invalid instrument type'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const instrument = await instrumentService.createInstrument({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(instrument);
    } catch (error) {
      logger.error('Error creating instrument:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Refresh instrument prices
router.post(
  '/:isin/refresh-price',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const instrument = await instrumentService.refreshPrice(req.params.isin);
      res.json(instrument);
    } catch (error) {
      logger.error('Error refreshing price:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Refresh all prices
router.post(
  '/refresh-prices/all',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const result = await instrumentService.refreshAllPrices();
      res.json(result);
    } catch (error) {
      logger.error('Error refreshing prices:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Update instrument
router.put(
  '/:isin',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const instrument = await instrumentService.updateInstrument(req.params.isin, req.body, req.user.userId);
      res.json(instrument);
    } catch (error) {
      logger.error('Error updating instrument:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

