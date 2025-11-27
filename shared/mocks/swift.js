const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockSWIFT = {
  // Mock SWIFT settlement message
  sendSettlementMessage: async (tradeData) => {
    await delay(parseInt(process.env.SWIFT_MOCK_DELAY || 1000));
    
    logger.info('Mock SWIFT: Sending settlement message', { tradeId: tradeData.tradeId });
    
    const messageId = `SWIFT${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    return {
      success: true,
      messageId,
      status: 'sent',
      timestamp: new Date(),
      response: {
        mtType: 'MT202',
        reference: messageId,
        status: 'ACK',
      },
    };
  },

  // Mock SWIFT corporate action notification
  getCorporateActions: async (date) => {
    await delay(parseInt(process.env.SWIFT_MOCK_DELAY || 1000));
    
    logger.info('Mock SWIFT: Fetching corporate actions', { date });
    
    const actions = [];
    const count = faker.number.int({ min: 0, max: 5 });
    
    for (let i = 0; i < count; i++) {
      actions.push({
        actionId: `SWIFT-CA-${Date.now()}-${i}`,
        isin: faker.string.alphanumeric(12).toUpperCase(),
        actionType: faker.helpers.arrayElement(['dividend', 'bonus', 'rights', 'split']),
        announcementDate: faker.date.recent({ days: 30 }),
        exDate: faker.date.future({ days: 60 }),
        recordDate: faker.date.future({ days: 90 }),
        details: {
          rate: faker.number.float({ min: 0.1, max: 10, fractionDigits: 2 }),
          amount: faker.number.float({ min: 100, max: 10000, fractionDigits: 2 }),
        },
      });
    }
    
    return {
      success: true,
      actions,
      timestamp: new Date(),
    };
  },

  // Mock SWIFT confirmation
  confirmSettlement: async (messageId) => {
    await delay(parseInt(process.env.SWIFT_MOCK_DELAY || 1000));
    
    logger.info('Mock SWIFT: Confirming settlement', { messageId });
    
    return {
      success: true,
      messageId,
      confirmed: faker.datatype.boolean({ probability: 0.9 }),
      confirmationTime: new Date(),
      status: 'confirmed',
    };
  },
};

module.exports = mockSWIFT;

