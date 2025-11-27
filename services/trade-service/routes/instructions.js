const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const instructionService = require('../services/instructionService');
const logger = require('../../../shared/config/logger');

const router = express.Router();

// Get instructions
router.get('/', authenticate, async (req, res) => {
  try {
    const {
      status = 'all',
      priority,
      clientId,
      createdBy,
      page = 1,
      limit = 25,
    } = req.query;

    const instructions = await instructionService.getInstructions({
      status,
      priority,
      clientId,
      createdBy,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });

    res.json(instructions);
  } catch (error) {
    logger.error('Error fetching instructions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get instruction by ID
router.get('/:instructionId', authenticate, async (req, res) => {
  try {
    const instruction = await instructionService.getInstructionById(req.params.instructionId);
    if (!instruction) {
      return res.status(404).json({ error: 'Instruction not found' });
    }
    res.json(instruction);
  } catch (error) {
    logger.error('Error fetching instruction:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create instruction
router.post(
  '/',
  authenticate,
  authorize('maker', 'admin'),
  [
    body('clientId').notEmpty().withMessage('Client ID is required'),
    body('isin').notEmpty().withMessage('ISIN is required'),
    body('instructionType').isIn(['buy', 'sell', 'cash_transfer', 'pledge', 'release']).withMessage('Invalid instruction type'),
    body('quantity').optional().isFloat({ min: 0 }).withMessage('Quantity must be positive'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be positive'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const instruction = await instructionService.createInstruction({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(instruction);
    } catch (error) {
      logger.error('Error creating instruction:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Submit instruction
router.post(
  '/:instructionId/submit',
  authenticate,
  authorize('maker', 'admin'),
  async (req, res) => {
    try {
      const instruction = await instructionService.submitInstruction(
        req.params.instructionId,
        req.user.userId,
        req.body.comments
      );
      res.json(instruction);
    } catch (error) {
      logger.error('Error submitting instruction:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Approve instruction
router.post(
  '/:instructionId/approve',
  authenticate,
  authorize('checker', 'admin'),
  async (req, res) => {
    try {
      const instruction = await instructionService.approveInstruction(
        req.params.instructionId,
        req.user.userId,
        req.body.comments
      );
      res.json(instruction);
    } catch (error) {
      logger.error('Error approving instruction:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Reject instruction
router.post(
  '/:instructionId/reject',
  authenticate,
  authorize('checker', 'admin'),
  [body('reason').notEmpty().withMessage('Rejection reason is required')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const instruction = await instructionService.rejectInstruction(
        req.params.instructionId,
        req.user.userId,
        req.body.reason
      );
      res.json(instruction);
    } catch (error) {
      logger.error('Error rejecting instruction:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Complete instruction
router.post(
  '/:instructionId/complete',
  authenticate,
  authorize('checker', 'admin'),
  async (req, res) => {
    try {
      const instruction = await instructionService.completeInstruction(
        req.params.instructionId,
        req.user.userId
      );
      res.json(instruction);
    } catch (error) {
      logger.error('Error completing instruction:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;


