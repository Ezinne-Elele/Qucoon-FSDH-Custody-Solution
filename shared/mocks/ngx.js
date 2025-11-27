const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockNGX = {
  // Mock NGX trade data
  getTrades: async (date) => {
    await delay(parseInt(process.env.NGX_MOCK_DELAY || 500));
    
    logger.info('Mock NGX: Fetching trades', { date });
    
    const trades = [];
    const count = faker.number.int({ min: 10, max: 50 });
    
    for (let i = 0; i < count; i++) {
      trades.push({
        tradeId: `NGX-TRADE-${Date.now()}-${i}`,
        isin: faker.string.alphanumeric(12).toUpperCase(),
        tradeDate: date || new Date(),
        quantity: faker.number.int({ min: 100, max: 100000 }),
        price: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
        tradeType: faker.helpers.arrayElement(['buy', 'sell']),
      });
    }
    
    return {
      success: true,
      trades,
      timestamp: new Date(),
    };
  },

  // Mock NGX price data
  getPrice: async (isin) => {
    await delay(parseInt(process.env.NGX_MOCK_DELAY || 500));
    
    logger.info('Mock NGX: Fetching price', { isin });
    
    return {
      success: true,
      isin,
      price: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
      timestamp: new Date(),
    };
  },

  // Mock NGX corporate actions
  getCorporateActions: async (date) => {
    await delay(parseInt(process.env.NGX_MOCK_DELAY || 500));
    
    logger.info('Mock NGX: Fetching corporate actions', { date });
    
    return {
      success: true,
      actions: faker.datatype.boolean({ probability: 0.4 }) ? [{
        actionId: `NGX-CA-${Date.now()}`,
        isin: faker.string.alphanumeric(12).toUpperCase(),
        actionType: faker.helpers.arrayElement(['dividend', 'bonus', 'rights']),
        recordDate: faker.date.future({ days: 60 }),
      }] : [],
      timestamp: new Date(),
    };
  },
};

module.exports = mockNGX;

