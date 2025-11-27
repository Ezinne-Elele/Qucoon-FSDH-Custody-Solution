const { faker } = require('@faker-js/faker');
const logger = require('../config/logger');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mockAML = {
  // Mock AML/KYC validation
  validateKYC: async (kycData) => {
    await delay(1000);
    
    logger.info('Mock AML: Validating KYC', { 
      clientId: kycData.clientId || 'new' 
    });
    
    // Simulate validation checks
    const checks = {
      sanctionsCheck: faker.datatype.boolean({ probability: 0.95 }),
      pepCheck: faker.datatype.boolean({ probability: 0.9 }),
      adverseMediaCheck: faker.datatype.boolean({ probability: 0.95 }),
      identityVerification: faker.datatype.boolean({ probability: 0.98 }),
    };
    
    const allPassed = Object.values(checks).every(v => v === true);
    
    return {
      success: true,
      valid: allPassed,
      checks,
      riskScore: faker.number.int({ min: 0, max: 100 }),
      recommendation: allPassed ? 'approve' : 'review',
      timestamp: new Date(),
    };
  },

  // Mock AML screening
  screenClient: async (clientData) => {
    await delay(1000);
    
    logger.info('Mock AML: Screening client', { 
      name: clientData.clientName 
    });
    
    return {
      success: true,
      screened: true,
      riskLevel: faker.helpers.arrayElement(['low', 'medium', 'high']),
      alerts: faker.datatype.boolean({ probability: 0.1 }) ? [
        { type: 'sanctions', severity: 'medium' }
      ] : [],
      timestamp: new Date(),
    };
  },
};

module.exports = mockAML;

