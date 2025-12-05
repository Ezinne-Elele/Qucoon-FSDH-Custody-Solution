const User = require('../../../shared/models/User');
const mockAD = require('../../../shared/mocks/ad');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateUserId = () => {
  return `USER-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const userService = {
  async getUsers({ role, isActive, page, limit }) {
    const query = {};
    
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive;
    
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      User.find(query).select('-password -mfaSecret').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(query),
    ]);
    
    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getUserById(userId) {
    return User.findOne({ userId }).select('-password -mfaSecret');
  },

  async createUser(userData) {
    const existing = await User.findOne({ email: userData.email.toLowerCase() });
    if (existing) {
      throw new Error('User with this email already exists');
    }
    
    // Link with AD if provided (mock)
    let adUser = null;
    if (userData.activeDirectoryId) {
      adUser = await mockAD.getUser(userData.activeDirectoryId);
    }
    
    const user = new User({
      userId: generateUserId(),
      ...userData,
      email: userData.email.toLowerCase(),
      activeDirectoryId: adUser?.userId || userData.activeDirectoryId,
    });
    
    await user.save();
    
    logger.info('User created', { userId: user.userId, email: user.email, role: user.role });
    
    return user;
  },

  async updateUser(userId, updates, modifiedBy) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    // Don't allow updating password or sensitive fields directly
    delete updates.password;
    delete updates.mfaSecret;
    
    // Handle permissions array
    if (updates.permissions !== undefined) {
      user.permissions = Array.isArray(updates.permissions) ? updates.permissions : [];
    }
    
    Object.assign(user, updates);
    user.updatedAt = new Date();
    
    await user.save();
    
    logger.info('User updated', { userId, modifiedBy });
    
    return user.select('-password -mfaSecret');
  },

  async deleteUser(userId, deletedBy) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    // Soft delete by setting isActive to false
    user.isActive = false;
    await user.save();
    
    logger.info('User deleted (deactivated)', { userId, deletedBy });
    
    return user.select('-password -mfaSecret');
  },

  async updatePermissions(userId, permissions, modifiedBy) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    user.permissions = Array.isArray(permissions) ? permissions : [];
    user.updatedAt = new Date();
    
    await user.save();
    
    logger.info('User permissions updated', { userId, permissions, modifiedBy });
    
    return user.select('-password -mfaSecret');
  },

  async toggleActive(userId, modifiedBy) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    user.isActive = !user.isActive;
    await user.save();
    
    logger.info('User status toggled', { userId, isActive: user.isActive, modifiedBy });
    
    return user.select('-password -mfaSecret');
  },

  async deleteUser(userId, deletedBy) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    // Soft delete by setting isActive to false
    user.isActive = false;
    await user.save();
    
    logger.info('User deleted (deactivated)', { userId, deletedBy });
    
    return user.select('-password -mfaSecret');
  },

  async updatePermissions(userId, permissions, modifiedBy) {
    const user = await User.findOne({ userId });
    if (!user) {
      throw new Error('User not found');
    }
    
    user.permissions = Array.isArray(permissions) ? permissions : [];
    user.updatedAt = new Date();
    
    await user.save();
    
    logger.info('User permissions updated', { userId, permissions, modifiedBy });
    
    return user.select('-password -mfaSecret');
  },
};

module.exports = userService;

