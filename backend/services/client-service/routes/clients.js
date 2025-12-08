const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const clientService = require('../services/clientService');
const logger = require('../../../shared/config/logger');

// Get all clients
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, clientType, page = 1, limit = 50 } = req.query;
    const clients = await clientService.getClients({
      status,
      clientType,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(clients);
  } catch (error) {
    logger.error('Error fetching clients:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get client by ID
router.get('/:clientId', authenticate, async (req, res) => {
  try {
    const client = await clientService.getClientById(req.params.clientId);
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    logger.error('Error fetching client:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create client
router.post(
  '/',
  authenticate,
  authorize('admin', 'maker'),
  [
    body('clientName').notEmpty().withMessage('Client name is required'),
    body('clientType').isIn(['individual', 'corporate', 'institutional']).withMessage('Invalid client type'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const client = await clientService.createClient({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(client);
    } catch (error) {
      logger.error('Error creating client:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Validate KYC
router.post(
  '/:clientId/validate-kyc',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const client = await clientService.validateKYC(req.params.clientId, req.user.userId);
      res.json(client);
    } catch (error) {
      logger.error('Error validating KYC:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Sync with Flexcube
router.post(
  '/:clientId/sync-flexcube',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const result = await clientService.syncWithFlexcube(req.params.clientId);
      res.json(result);
    } catch (error) {
      logger.error('Error syncing with Flexcube:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Update client
router.put(
  '/:clientId',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const client = await clientService.updateClient(req.params.clientId, req.body, req.user.userId);
      res.json(client);
    } catch (error) {
      logger.error('Error updating client:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Request client closure
router.post(
  '/:clientId/request-closure',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const { reason } = req.body;
      const result = await clientService.requestClosure(
        req.params.clientId, 
        req.user.userId,
        reason
      );
      res.json(result);
    } catch (error) {
      logger.error('Error requesting closure:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Approve client closure
router.post(
  '/:clientId/approve-closure',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const client = await clientService.approveClosure(req.params.clientId, req.user.userId);
      res.json(client);
    } catch (error) {
      logger.error('Error approving closure:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

