const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockGL = {
  // Mock GL posting
  postEntry: async (entryData) => {
    await delay(500);
    
    logger.info('Mock GL: Posting entry', { 
      type: entryData.type,
      amount: entryData.amount 
    });
    
    return {
      success: true,
      glReference: `GL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      posted: true,
      timestamp: new Date(),
    };
  },

  // Mock GL reconciliation
  reconcile: async (period, type) => {
    await delay(1000);
    
    logger.info('Mock GL: Reconciling', { period, type });
    
    return {
      success: true,
      reconciled: true,
      period,
      type,
      entries: faker.number.int({ min: 10, max: 100 }),
      totalAmount: faker.number.float({ min: 100000, max: 10000000, fractionDigits: 2 }),
      timestamp: new Date(),
    };
  },

  // Mock GL balance query
  getBalance: async (accountCode, date) => {
    await delay(300);
    
    logger.info('Mock GL: Fetching balance', { accountCode, date });
    
    return {
      success: true,
      accountCode,
      balance: faker.number.float({ min: 0, max: 10000000, fractionDigits: 2 }),
      date: date || new Date(),
    };
  },
};

module.exports = mockGL;

