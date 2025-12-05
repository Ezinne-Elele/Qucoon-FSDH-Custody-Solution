const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockAFEX = {
  // Mock AFEX commodity data
  getCommodities: async () => {
    await delay(500);
    
    logger.info('Mock AFEX: Fetching commodities');
    
    return {
      success: true,
      commodities: [
        { code: 'COTTON', name: 'Cotton', price: faker.number.float({ min: 100, max: 500, fractionDigits: 2 }) },
        { code: 'COCOA', name: 'Cocoa', price: faker.number.float({ min: 200, max: 800, fractionDigits: 2 }) },
        { code: 'GINGER', name: 'Ginger', price: faker.number.float({ min: 50, max: 300, fractionDigits: 2 }) },
      ],
      timestamp: new Date(),
    };
  },

  // Mock AFEX price
  getPrice: async (commodityCode) => {
    await delay(500);
    
    logger.info('Mock AFEX: Fetching price', { commodityCode });
    
    return {
      success: true,
      commodityCode,
      price: faker.number.float({ min: 50, max: 800, fractionDigits: 2 }),
      timestamp: new Date(),
    };
  },
};

module.exports = mockAFEX;

