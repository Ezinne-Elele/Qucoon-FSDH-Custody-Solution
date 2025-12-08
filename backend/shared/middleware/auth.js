const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Support mock tokens for demo/development
    if (token.startsWith('mock_token_')) {
      // Extract userId from mock token format: mock_token_USERID_TIMESTAMP
      // Token format: mock_token_STAFF-001_1234567890
      // Split on '_' gives: ['mock', 'token', 'STAFF-001', '1234567890']
      const parts = token.split('_');
      if (parts.length >= 4) {
        const userId = parts[2]; // e.g., 'STAFF-001'
        // Get user role from userId
        // Frontend uses: STAFF-001 (admin), STAFF-002 (maker), STAFF-003 (checker), STAFF-004 (viewer)
        // Also: USER-EZINNE (checker), USER-ALIU (maker)
        let role = 'viewer';
        let permissions = [];
        
        if (userId === 'STAFF-001' || userId.includes('ADMIN') || userId === 'ADMIN-001') {
          role = 'admin';
          permissions = ['approve_instructions', 'manage_users', 'view_all', 'manage_settings'];
        } else if (userId === 'STAFF-002' || userId.includes('MAKER') || userId === 'MAKER-001' || userId === 'USER-ALIU') {
          role = 'maker';
          permissions = userId === 'USER-ALIU' ? ['create_trades', 'view_trades'] : ['create_trades', 'view_trades'];
        } else if (userId === 'STAFF-003' || userId.includes('CHECKER') || userId === 'CHECKER-001' || userId === 'USER-EZINNE') {
          role = 'checker';
          permissions = ['approve_instructions', 'view_all'];
        } else if (userId === 'STAFF-004') {
          role = 'viewer';
          permissions = [];
        }
        
        req.user = {
          userId,
          role,
          email: `${role}@fsdh.com`,
          permissions,
        };
        logger.info('Mock token authenticated', { userId, role, permissions });
        return next();
      } else {
        logger.warn('Invalid mock token format', { token, parts: parts.length });
      }
    }

    // Try JWT verification for real tokens
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default-secret');
      // Ensure role and permissions are set from decoded token
      req.user = {
        userId: decoded.userId || decoded.id || decoded._id,
        role: decoded.role,
        email: decoded.email,
        permissions: decoded.permissions || [],
        ...decoded,
      };
      logger.info('JWT token authenticated', { userId: req.user.userId, role: req.user.role });
      next();
    } catch (jwtError) {
      logger.error('JWT verification error:', jwtError);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  } catch (error) {
    logger.error('Authentication error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const userRole = req.user.role;
    const userPermissions = req.user.permissions || [];
    
    // Admin always has access
    if (userRole === 'admin') {
      logger.info('Admin access granted', { userId: req.user.userId, role: userRole });
      return next();
    }
    
    // Check role-based authorization
    if (roles.includes(userRole)) {
      logger.info('Role-based access granted', { userId: req.user.userId, role: userRole, requiredRoles: roles });
      return next();
    }
    
    // Check permission-based authorization for authorization queue
    // If checker role is required, also allow users with 'approve_instructions' or 'approve_account_closures' permission
    if (roles.includes('checker') && (
      userPermissions.includes('approve_instructions') || 
      userPermissions.includes('approve_account_closures')
    )) {
      logger.info('Permission-based access granted', { 
        userId: req.user.userId, 
        role: userRole, 
        permissions: userPermissions.filter(p => p.includes('approve'))
      });
      return next();
    }
    
    logger.warn('Authorization denied', { 
      userId: req.user.userId, 
      role: userRole, 
      requiredRoles: roles, 
      permissions: userPermissions,
      user: req.user 
    });
    return res.status(403).json({ 
      error: 'Insufficient permissions',
      message: `Access denied. You need ${roles.join(' or ')} role to access this resource.`,
      userRole,
      requiredRoles: roles
    });
  };
};

const requireMFA = (req, res, next) => {
  if (!req.user.mfaVerified) {
    return res.status(403).json({ 
      error: 'MFA verification required',
      requiresMFA: true 
    });
  }
  next();
};

module.exports = { authenticate, authorize, requireMFA };

