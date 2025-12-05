const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const settlementInstructionService = require('../services/settlementInstructionService');
const logger = require('../../../shared/config/logger');

// Get all settlement instructions (authorization queue)
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, instructionType, page = 1, limit = 50 } = req.query;
    const result = await settlementInstructionService.getSettlementInstructions({
      status,
      instructionType,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(result);
  } catch (error) {
    logger.error('Error fetching settlement instructions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get settlement instruction by ID
router.get('/:instructionId', authenticate, async (req, res) => {
  try {
    const instruction = await settlementInstructionService.getSettlementInstructionById(req.params.instructionId);
    if (!instruction) {
      return res.status(404).json({ error: 'Settlement instruction not found' });
    }
    res.json(instruction);
  } catch (error) {
    logger.error('Error fetching settlement instruction:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get settlement instructions by trade ID
router.get('/trade/:tradeId', authenticate, async (req, res) => {
  try {
    const instructions = await settlementInstructionService.getSettlementInstructionsByTradeId(req.params.tradeId);
    res.json({ instructions });
  } catch (error) {
    logger.error('Error fetching settlement instructions by trade:', error);
    res.status(500).json({ error: error.message });
  }
});

// Mark instruction as matched (called by CSD/webhook)
router.post('/:instructionId/match', authenticate, async (req, res) => {
  try {
    const instruction = await settlementInstructionService.markAsMatched(
      req.params.instructionId,
      req.body.matchedAt ? new Date(req.body.matchedAt) : undefined
    );
    
    res.json(instruction);
  } catch (error) {
    logger.error('Error marking settlement instruction as matched:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

