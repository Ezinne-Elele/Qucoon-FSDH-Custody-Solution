const User = require('../../../shared/models/User');
const jwt = require('jsonwebtoken');
// Mock MFA - in production, use speakeasy
// const speakeasy = require('speakeasy');
const logger = require('../../../shared/config/logger');
const mockAD = require('../../../shared/mocks/ad');

const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      role: user.role,
      mfaVerified: false,
    },
    process.env.JWT_SECRET || 'default-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

const authService = {
  async login(email, password) {
    // Try AD authentication first (mock)
    const adAuth = await mockAD.authenticate(email, password);
    
    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      // Create user from AD
      user = new User({
        userId: adAuth.userId,
        email: adAuth.email,
        firstName: adAuth.firstName || 'User',
        lastName: adAuth.lastName || 'Name',
        role: 'viewer', // Default role
        activeDirectoryId: adAuth.userId,
        isActive: true,
      });
      await user.save();
    } else {
      // Verify password (for non-AD users)
      if (!user.activeDirectoryId) {
        const isValid = await user.comparePassword(password);
        if (!isValid) {
          throw new Error('Invalid credentials');
        }
      }
    }
    
    if (!user.isActive) {
      throw new Error('User account is inactive');
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Generate token
    const token = generateToken(user);
    
    // Check if MFA is required
    const requiresMFA = user.mfaEnabled && ['admin', 'checker'].includes(user.role);
    
    logger.info('User logged in', { userId: user.userId, email, requiresMFA });
    
    return {
      token,
      user: {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      requiresMFA,
    };
  },

  async verifyMFA(userId, token) {
    const user = await User.findOne({ userId }).select('+mfaSecret');
    if (!user) {
      throw new Error('User not found');
    }
    
    if (!user.mfaEnabled) {
      throw new Error('MFA not enabled for user');
    }
    
    // Mock MFA verification - in production, use speakeasy
    // For demo, accept any 6-digit token
    const isValid = /^\d{6}$/.test(token);
    
    if (!isValid) {
      throw new Error('Invalid MFA token');
    }
    
    // Generate new token with MFA verified
    const newToken = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        role: user.role,
        mfaVerified: true,
      },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    
    logger.info('MFA verified', { userId });
    
    return {
      token: newToken,
      verified: true,
    };
  },

  async setupMFA(userId) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    // Generate secret (mock - in production, use speakeasy)
    const mockSecret = `MOCK-SECRET-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    user.mfaSecret = mockSecret;
    user.mfaEnabled = true;
    await user.save();
    
    // Generate QR code (mock)
    const qrCodeUrl = `data:image/png;base64,mock-qr-code-${Date.now()}`;
    
    logger.info('MFA setup', { userId });
    
    return {
      secret: mockSecret,
      qrCode: qrCodeUrl,
      manualEntryKey: mockSecret,
    };
  },
};

module.exports = authService;

