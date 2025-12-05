const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const billingService = require('../services/billingService');
const logger = require('../../../shared/config/logger');

// Get all invoices
router.get('/invoices', authenticate, async (req, res) => {
  try {
    const { clientId, status, startDate, endDate, page = 1, limit = 50 } = req.query;
    const invoices = await billingService.getInvoices({
      clientId,
      status,
      startDate,
      endDate,
      page: parseInt(page),
      limit: parseInt(limit),
    });
    res.json(invoices);
  } catch (error) {
    logger.error('Error fetching invoices:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get invoice by ID
router.get('/invoices/:invoiceId', authenticate, async (req, res) => {
  try {
    const invoice = await billingService.getInvoiceById(req.params.invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    logger.error('Error fetching invoice:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate invoice
router.post(
  '/invoices/generate',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const { clientId, period } = req.body;
      const invoice = await billingService.generateInvoice(clientId, period, req.user.userId);
      res.status(201).json(invoice);
    } catch (error) {
      logger.error('Error generating invoice:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Send invoice
router.post(
  '/invoices/:invoiceId/send',
  authenticate,
  authorize('admin', 'maker'),
  async (req, res) => {
    try {
      const result = await billingService.sendInvoice(req.params.invoiceId);
      res.json(result);
    } catch (error) {
      logger.error('Error sending invoice:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Add adjustment
router.post(
  '/invoices/:invoiceId/adjustments',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { amount, reason } = req.body;
      const invoice = await billingService.addAdjustment(req.params.invoiceId, amount, reason, req.user.userId);
      res.json(invoice);
    } catch (error) {
      logger.error('Error adding adjustment:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Generate GL postings
router.post(
  '/generate-gl',
  authenticate,
  authorize('admin', 'checker'),
  async (req, res) => {
    try {
      const { period } = req.body;
      const result = await billingService.generateGLPostings(period);
      res.json(result);
    } catch (error) {
      logger.error('Error generating GL postings:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

