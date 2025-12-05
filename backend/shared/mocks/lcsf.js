const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockLCSF = {
  // Mock LCSF derivatives data
  getDerivatives: async () => {
    await delay(500);
    
    logger.info('Mock LCSF: Fetching derivatives');
    
    return {
      success: true,
      derivatives: [],
      timestamp: new Date(),
    };
  },

  // Mock LCSF price
  getPrice: async (derivativeId) => {
    await delay(500);
    
    logger.info('Mock LCSF: Fetching price', { derivativeId });
    
    return {
      success: true,
      derivativeId,
      price: faker.number.float({ min: 100, max: 5000, fractionDigits: 2 }),
      timestamp: new Date(),
    };
  },
};

module.exports = mockLCSF;

