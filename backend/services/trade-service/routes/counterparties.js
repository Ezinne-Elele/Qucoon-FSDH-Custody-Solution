const express = require('express');
const router = express.Router();
const { authenticate } = require('../../../shared/middleware/auth');
const Counterparty = require('../../../shared/models/Counterparty');
const logger = require('../../../shared/config/logger');

// Get all counterparties
router.get('/', authenticate, async (req, res) => {
  try {
    const { type, status, page = 1, limit = 100 } = req.query;
    const query = {};
    
    if (type) {
      query.type = type;
    }
    
    if (status) {
      query.status = status;
    } else {
      // Default to active only
      query.status = 'active';
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [counterparties, total] = await Promise.all([
      Counterparty.find(query)
        .sort({ name: 1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Counterparty.countDocuments(query),
    ]);
    
    res.json({
      counterparties,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    logger.error('Error fetching counterparties:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get counterparty by ID
router.get('/:counterpartyId', authenticate, async (req, res) => {
  try {
    const counterparty = await Counterparty.findOne({ counterpartyId: req.params.counterpartyId });
    
    if (!counterparty) {
      return res.status(404).json({ error: 'Counterparty not found' });
    }
    
    res.json(counterparty);
  } catch (error) {
    logger.error('Error fetching counterparty:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

