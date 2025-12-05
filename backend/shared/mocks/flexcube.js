const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockFlexcube = {
  // Mock Flexcube cash settlement
  processCashSettlement: async (settlementData) => {
    await delay(500);
    
    logger.info('Mock Flexcube: Processing cash settlement', { 
      clientId: settlementData.clientId 
    });
    
    return {
      success: true,
      settlementId: `FC-SETTLE-${Date.now()}`,
      status: 'completed',
      timestamp: new Date(),
    };
  },

  // Mock Flexcube account sync
  syncAccount: async (clientId) => {
    await delay(500);
    
    logger.info('Mock Flexcube: Syncing account', { clientId });
    
    return {
      success: true,
      accountId: faker.string.alphanumeric(10),
      balance: faker.number.float({ min: 0, max: 10000000, fractionDigits: 2 }),
      currency: 'NGN',
      lastSync: new Date(),
    };
  },

  // Mock Flexcube account data
  getAccountData: async (clientId) => {
    await delay(500);
    
    logger.info('Mock Flexcube: Fetching account data', { clientId });
    
    return {
      success: true,
      accountId: faker.string.alphanumeric(10),
      balance: faker.number.float({ min: 0, max: 10000000, fractionDigits: 2 }),
      currency: 'NGN',
      accountType: faker.helpers.arrayElement(['current', 'savings', 'custody']),
    };
  },
};

module.exports = mockFlexcube;

