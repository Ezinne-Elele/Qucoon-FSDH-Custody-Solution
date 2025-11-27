const CorporateAction = require('../../../shared/models/CorporateAction');
const mockGL = require('../../../shared/mocks/gl');
const logger = require('../../../shared/config/logger');

// In-memory income records (in production, use a proper Income model)
const incomeRecords = [];

const generateIncomeId = () => {
  return `INC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const incomeService = {
  async getIncomeRecords({ clientId, startDate, endDate, page, limit }) {
    let filtered = [...incomeRecords];
    
    if (clientId) {
      filtered = filtered.filter(r => r.clientId === clientId);
    }
    
    if (startDate || endDate) {
      filtered = filtered.filter(r => {
        const date = new Date(r.incomeDate);
        if (startDate && date < new Date(startDate)) return false;
        if (endDate && date > new Date(endDate)) return false;
        return true;
      });
    }
    
    const skip = (page - 1) * limit;
    const total = filtered.length;
    const records = filtered.slice(skip, skip + limit);
    
    return {
      records,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async calculateIncomeFromAction(actionId) {
    const action = await CorporateAction.findOne({ actionId });
    if (!action) {
      throw new Error('Corporate action not found');
    }
    
    if (action.actionType !== 'dividend') {
      throw new Error('Income calculation only applicable to dividend actions');
    }
    
    const incomeRecordsCreated = [];
    
    for (const entitlement of action.clientEntitlements) {
      if (entitlement.entitlementValue > 0) {
        const incomeRecord = {
          incomeId: generateIncomeId(),
          clientId: entitlement.clientId,
          portfolioId: entitlement.portfolioId,
          actionId: action.actionId,
          isin: action.isin,
          incomeType: 'dividend',
          grossAmount: entitlement.entitlementValue,
          taxAmount: 0,
          netAmount: entitlement.entitlementValue,
          incomeDate: action.paymentDate || action.recordDate,
          taxProcessed: false,
          glPosted: false,
          createdAt: new Date(),
        };
        
        incomeRecords.push(incomeRecord);
        incomeRecordsCreated.push(incomeRecord);
      }
    }
    
    logger.info('Income calculated from corporate action', { 
      actionId, 
      recordsCreated: incomeRecordsCreated.length 
    });
    
    return {
      actionId,
      recordsCreated: incomeRecordsCreated.length,
      records: incomeRecordsCreated,
    };
  },

  async processWithholdingTax(incomeId, taxRate) {
    const incomeRecord = incomeRecords.find(r => r.incomeId === incomeId);
    if (!incomeRecord) {
      throw new Error('Income record not found');
    }
    
    if (incomeRecord.taxProcessed) {
      throw new Error('Tax already processed for this income record');
    }
    
    const taxAmount = incomeRecord.grossAmount * (taxRate / 100);
    incomeRecord.taxAmount = taxAmount;
    incomeRecord.netAmount = incomeRecord.grossAmount - taxAmount;
    incomeRecord.taxRate = taxRate;
    incomeRecord.taxProcessed = true;
    incomeRecord.taxProcessedAt = new Date();
    
    logger.info('Withholding tax processed', { incomeId, taxRate, taxAmount });
    
    return incomeRecord;
  },

  async generateGLPostings(period) {
    const { startDate, endDate } = period;
    
    const recordsToPost = incomeRecords.filter(r => {
      const date = new Date(r.incomeDate);
      return !r.glPosted && 
             date >= new Date(startDate) && 
             date <= new Date(endDate);
    });
    
    const postings = [];
    const errors = [];
    
    for (const record of recordsToPost) {
      try {
        const glEntry = {
          type: 'income',
          accountCode: '4000', // Income account
          amount: record.netAmount,
          taxAmount: record.taxAmount,
          reference: record.incomeId,
          clientId: record.clientId,
          date: record.incomeDate,
        };
        
        const glResult = await mockGL.postEntry(glEntry);
        
        record.glPosted = true;
        record.glReference = glResult.glReference;
        record.glPostedAt = new Date();
        
        postings.push({
          incomeId: record.incomeId,
          glReference: glResult.glReference,
        });
      } catch (error) {
        errors.push({ incomeId: record.incomeId, error: error.message });
        logger.error('Error posting GL entry', { incomeId: record.incomeId, error: error.message });
      }
    }
    
    logger.info('GL postings generated', { 
      period, 
      posted: postings.length, 
      errors: errors.length 
    });
    
    return {
      period,
      posted: postings.length,
      postings,
      errors,
    };
  },
};

module.exports = incomeService;

