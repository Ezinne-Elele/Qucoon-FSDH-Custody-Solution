const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const authorizationService = require('../services/authorizationService');
const logger = require('../../../shared/config/logger');

// Get all pending authorizations
router.get('/', authenticate, authorize(['checker', 'admin']), async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const result = await authorizationService.getPendingAuthorizations({
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(result);
  } catch (error) {
    logger.error('Error fetching pending authorizations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get authorization by ID
router.get('/:authorizationId', authenticate, authorize(['checker', 'admin']), async (req, res) => {
  try {
    const { type } = req.query;
    const authorization = await authorizationService.getAuthorizationById(
      req.params.authorizationId,
      type || 'client_instruction'
    );
    
    if (!authorization) {
      return res.status(404).json({ error: 'Authorization not found' });
    }
    
    res.json(authorization);
  } catch (error) {
    logger.error('Error fetching authorization:', error);
    res.status(500).json({ error: error.message });
  }
});

// Approve authorization (instruction or account closure)
router.post('/:authorizationId/approve', authenticate, authorize(['checker', 'admin']), async (req, res) => {
  try {
    const { comments, type } = req.body;
    const userId = req.user.userId || req.user.id;
    const userRole = req.user.role || 'checker';
    const ipAddress = req.ip || req.connection.remoteAddress;
    
    let result;
    if (type === 'account_closure') {
      result = await authorizationService.approveAccountClosure(
        req.params.authorizationId,
        userId,
        userRole,
        comments,
        ipAddress
      );
    } else {
      // Default to client instruction
      result = await authorizationService.approveClientInstruction(
        req.params.authorizationId,
        userId,
        userRole,
        comments,
        ipAddress
      );
    }
    
    res.json(result);
  } catch (error) {
    logger.error('Error approving authorization:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reject authorization (instruction or account closure)
router.post('/:authorizationId/reject', authenticate, authorize(['checker', 'admin']), async (req, res) => {
  try {
    const { rejectionReason, type } = req.body;
    if (!rejectionReason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }
    
    const userId = req.user.userId || req.user.id;
    const userRole = req.user.role || 'checker';
    const ipAddress = req.ip || req.connection.remoteAddress;
    
    let result;
    if (type === 'account_closure') {
      result = await authorizationService.rejectAccountClosure(
        req.params.authorizationId,
        userId,
        userRole,
        rejectionReason,
        ipAddress
      );
    } else {
      // Default to client instruction
      result = await authorizationService.rejectClientInstruction(
        req.params.authorizationId,
        userId,
        userRole,
        rejectionReason,
        ipAddress
      );
    }
    
    res.json(result);
  } catch (error) {
    logger.error('Error rejecting authorization:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

