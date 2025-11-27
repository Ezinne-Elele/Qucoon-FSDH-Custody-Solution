const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authService = require('../services/authService');
const logger = require('../../../shared/config/logger');

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error) {
      logger.error('Login error:', error);
      res.status(401).json({ error: error.message });
    }
  }
);

// Verify MFA
router.post(
  '/verify-mfa',
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('token').notEmpty().withMessage('MFA token is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { userId, token } = req.body;
      const result = await authService.verifyMFA(userId, token);
      res.json(result);
    } catch (error) {
      logger.error('MFA verification error:', error);
      res.status(401).json({ error: error.message });
    }
  }
);

// Setup MFA
router.post(
  '/setup-mfa',
  async (req, res) => {
    try {
      const { userId } = req.body;
      const result = await authService.setupMFA(userId);
      res.json(result);
    } catch (error) {
      logger.error('MFA setup error:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

