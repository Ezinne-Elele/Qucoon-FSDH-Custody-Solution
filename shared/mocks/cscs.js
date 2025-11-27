const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockCSCS = {
  // Mock CSCS trade validation
  validateTrade: async (tradeData) => {
    await delay(parseInt(process.env.CSCS_MOCK_DELAY || 500));
    
    logger.info('Mock CSCS: Validating trade', { tradeId: tradeData.tradeId });
    
    return {
      success: true,
      valid: faker.datatype.boolean({ probability: 0.95 }),
      validationId: `CSCS-VAL-${Date.now()}`,
      errors: faker.datatype.boolean({ probability: 0.1 }) ? [
        { field: 'quantity', message: 'Quantity exceeds available balance' }
      ] : [],
    };
  },

  // Mock CSCS position data
  getPositions: async (clientId, date) => {
    await delay(parseInt(process.env.CSCS_MOCK_DELAY || 500));
    
    logger.info('Mock CSCS: Fetching positions', { clientId, date });
    
    const positions = [];
    const count = faker.number.int({ min: 5, max: 20 });
    
    for (let i = 0; i < count; i++) {
      positions.push({
        isin: faker.string.alphanumeric(12).toUpperCase(),
        quantity: faker.number.int({ min: 100, max: 100000 }),
        value: faker.number.float({ min: 10000, max: 10000000, fractionDigits: 2 }),
        date: date || new Date(),
      });
    }
    
    return {
      success: true,
      positions,
      timestamp: new Date(),
    };
  },

  // Mock CSCS corporate actions
  getCorporateActions: async (isin, date) => {
    await delay(parseInt(process.env.CSCS_MOCK_DELAY || 500));
    
    logger.info('Mock CSCS: Fetching corporate actions', { isin, date });
    
    return {
      success: true,
      actions: faker.datatype.boolean({ probability: 0.3 }) ? [{
        actionId: `CSCS-CA-${Date.now()}`,
        isin,
        actionType: faker.helpers.arrayElement(['dividend', 'bonus']),
        recordDate: faker.date.future({ days: 60 }),
      }] : [],
      timestamp: new Date(),
    };
  },

  // Mock CSCS price data
  getPrice: async (isin) => {
    await delay(parseInt(process.env.CSCS_MOCK_DELAY || 500));
    
    logger.info('Mock CSCS: Fetching price', { isin });
    
    return {
      success: true,
      isin,
      price: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
      timestamp: new Date(),
    };
  },
};

module.exports = mockCSCS;

