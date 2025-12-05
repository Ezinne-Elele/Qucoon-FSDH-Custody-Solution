const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockAD = {
  // Mock Active Directory authentication
  authenticate: async (username, password) => {
    await delay(500);
    
    logger.info('Mock AD: Authenticating user', { username });
    
    // Mock validation - accept any password for demo
    return {
      success: true,
      authenticated: true,
      userId: `AD-${username.toUpperCase()}`,
      email: `${username}@fsdh.local`,
      groups: faker.helpers.arrayElements(['custody-users', 'makers', 'checkers'], { min: 1, max: 3 }),
      timestamp: new Date(),
    };
  },

  // Mock AD user lookup
  getUser: async (userId) => {
    await delay(500);
    
    logger.info('Mock AD: Fetching user', { userId });
    
    return {
      success: true,
      userId,
      email: faker.internet.email(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      groups: faker.helpers.arrayElements(['custody-users'], { min: 1, max: 2 }),
      active: true,
    };
  },

  // Mock AD credential change
  changePassword: async (userId, oldPassword, newPassword) => {
    await delay(500);
    
    logger.info('Mock AD: Changing password', { userId });
    
    return {
      success: true,
      changed: true,
      timestamp: new Date(),
    };
  },
};

module.exports = mockAD;

