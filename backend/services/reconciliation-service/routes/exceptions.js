const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const exceptionService = require('../services/exceptionService');
const logger = require('../../../shared/config/logger');

// Get all exceptions
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, status, severity, assignedTo, page = 1, limit = 50 } = req.query;
    const exceptions = await exceptionService.getExceptions({
      category,
      status,
      severity,
      assignedTo,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(exceptions);
  } catch (error) {
    logger.error('Error fetching exceptions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get exception by ID
router.get('/:exceptionId', authenticate, async (req, res) => {
  try {
    const exception = await exceptionService.getExceptionById(req.params.exceptionId);
    if (!exception) {
      return res.status(404).json({ error: 'Exception not found' });
    }
    res.json(exception);
  } catch (error) {
    logger.error('Error fetching exception:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create exception
router.post(
  '/',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const exception = await exceptionService.createException({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(exception);
    } catch (error) {
      logger.error('Error creating exception:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Assign exception
router.post(
  '/:exceptionId/assign',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { assignedTo } = req.body;
      const exception = await exceptionService.assignException(req.params.exceptionId, assignedTo, req.user.userId);
      res.json(exception);
    } catch (error) {
      logger.error('Error assigning exception:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Resolve exception
router.post(
  '/:exceptionId/resolve',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { rootCause, resolution } = req.body;
      const exception = await exceptionService.resolveException(
        req.params.exceptionId,
        rootCause,
        resolution,
        req.user.userId
      );
      res.json(exception);
    } catch (error) {
      logger.error('Error resolving exception:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Escalate exception
router.post(
  '/:exceptionId/escalate',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { reason } = req.body;
      const exception = await exceptionService.escalateException(
        req.params.exceptionId,
        req.user.userId,
        reason
      );
      res.json(exception);
    } catch (error) {
      logger.error('Error escalating exception:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Get exception dashboard
router.get('/dashboard/summary', authenticate, async (req, res) => {
  try {
    const summary = await exceptionService.getDashboardSummary();
    res.json(summary);
  } catch (error) {
    logger.error('Error fetching dashboard:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

