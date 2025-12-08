const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticate, authorize } = require('../../../shared/middleware/auth');
const userService = require('../services/userService');
const logger = require('../../../shared/config/logger');

// Get all users
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { role, isActive, page = 1, limit = 50 } = req.query;
    const queryParams = {
      role,
      page: parseInt(page),
      limit: parseInt(limit),
    };
    
    // Only add isActive filter if explicitly provided in query
    if (isActive !== undefined) {
      queryParams.isActive = isActive === 'true';
    }
    
    const users = await userService.getUsers(queryParams);
    res.json(users);
  } catch (error) {
    logger.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:userId', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    logger.error('Error fetching user:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create user
router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('role').isIn(['admin', 'maker', 'checker', 'viewer', 'client']).withMessage('Invalid role'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const user = await userService.createUser({
        ...req.body,
        createdBy: req.user.userId,
      });
      res.status(201).json(user);
    } catch (error) {
      logger.error('Error creating user:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Update user
router.put(
  '/:userId',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const user = await userService.updateUser(req.params.userId, req.body, req.user.userId);
      res.json(user);
    } catch (error) {
      logger.error('Error updating user:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Enable/Disable user
router.post(
  '/:userId/toggle-active',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const user = await userService.toggleActive(req.params.userId, req.user.userId);
      res.json(user);
    } catch (error) {
      logger.error('Error toggling user status:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Delete user (soft delete)
router.delete(
  '/:userId',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const user = await userService.deleteUser(req.params.userId, req.user.userId);
      res.json(user);
    } catch (error) {
      logger.error('Error deleting user:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Update user permissions
router.put(
  '/:userId/permissions',
  authenticate,
  authorize('admin'),
  async (req, res) => {
    try {
      const { permissions } = req.body;
      if (!Array.isArray(permissions)) {
        return res.status(400).json({ error: 'Permissions must be an array' });
      }
      const user = await userService.updatePermissions(req.params.userId, permissions, req.user.userId);
      res.json(user);
    } catch (error) {
      logger.error('Error updating user permissions:', error);
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;

