const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockFMDQ = {
  // Mock FMDQ trade matching
  matchTrade: async (tradeData) => {
    await delay(500);
    
    logger.info('Mock FMDQ: Matching trade', { tradeId: tradeData.tradeId });
    
    return {
      success: true,
      matched: faker.datatype.boolean({ probability: 0.9 }),
      matchId: `FMDQ-MATCH-${Date.now()}`,
      timestamp: new Date(),
    };
  },

  // Mock FMDQ settlement
  getSettlements: async (date) => {
    await delay(500);
    
    logger.info('Mock FMDQ: Fetching settlements', { date });
    
    return {
      success: true,
      settlements: [],
      timestamp: new Date(),
    };
  },

  // Mock FMDQ price data
  getPrice: async (isin) => {
    await delay(500);
    
    logger.info('Mock FMDQ: Fetching price', { isin });
    
    return {
      success: true,
      isin,
      price: faker.number.float({ min: 50, max: 5000, fractionDigits: 2 }),
      timestamp: new Date(),
    };
  },
};

module.exports = mockFMDQ;

