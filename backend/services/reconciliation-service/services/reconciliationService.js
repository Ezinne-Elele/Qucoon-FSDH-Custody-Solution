const Reconciliation = require('../../../shared/models/Reconciliation');
const Exception = require('../../../shared/models/Exception');
const Trade = require('../../../shared/models/Trade');
const Client = require('../../../shared/models/Client');
const mockCSCS = require('../../../shared/mocks/cscs');
const mockNGX = require('../../../shared/mocks/ngx');
const mockFlexcube = require('../../../shared/mocks/flexcube');
const mockSMTP = require('../../../shared/mocks/smtp');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateReconciliationId = () => {
  return `REC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const reconciliationService = {
  async getReconciliations({ type, source, status, startDate, endDate, page, limit }) {
    const query = {};
    
    if (type) query.reconciliationType = type;
    if (source) query.source = source;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.reconciliationDate = {};
      if (startDate) query.reconciliationDate.$gte = new Date(startDate);
      if (endDate) query.reconciliationDate.$lte = new Date(endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [reconciliations, total] = await Promise.all([
      Reconciliation.find(query).sort({ reconciliationDate: -1 }).skip(skip).limit(limit),
      Reconciliation.countDocuments(query),
    ]);
    
    return {
      reconciliations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getReconciliationById(reconciliationId) {
    return Reconciliation.findOne({ reconciliationId });
  },

  async importReconciliationFile({ source, fileData, reconciliationDate, createdBy }) {
    // Mock file import - in production, parse actual file (CSV, Excel, etc.)
    const reconciliationId = generateReconciliationId();
    
    // Get system positions for comparison
    const systemPositions = await this.getSystemPositions(reconciliationDate);
    
    // Mock external positions from file
    const externalPositions = fileData || this.generateMockExternalPositions(source, systemPositions);
    
    // Match and identify breaks
    const records = this.matchPositions(systemPositions, externalPositions);
    
    // Calculate summary
    const summary = this.calculateSummary(records);
    
    // Create exceptions for breaks
    const exceptions = [];
    for (const record of records) {
      if (record.status === 'break') {
        const exception = await this.createReconciliationException(reconciliationId, record);
        exceptions.push(exception.exceptionId);
        record.exceptionId = exception.exceptionId;
      }
    }
    
    const reconciliation = new Reconciliation({
      reconciliationId,
      reconciliationType: 'position',
      source,
      reconciliationDate: new Date(reconciliationDate),
      fileReference: `FILE-${Date.now()}`,
      records,
      summary,
      status: 'pending',
      exceptions: exceptions.map(eid => ({ exceptionId: eid })),
      createdBy,
    });
    
    await reconciliation.save();
    
    logger.info('Reconciliation imported', { reconciliationId, source, breaks: summary.breakRecords });
    
    return reconciliation;
  },

  async getSystemPositions(date) {
    // Get positions from trades
    const trades = await Trade.find({
      status: { $in: ['settled', 'closed'] },
      tradeDate: { $lte: date },
    });
    
    const positions = {};
    trades.forEach(trade => {
      const key = `${trade.clientId}-${trade.portfolioId || 'default'}-${trade.isin}`;
      if (!positions[key]) {
        positions[key] = {
          clientId: trade.clientId,
          portfolioId: trade.portfolioId,
          isin: trade.isin,
          quantity: 0,
          value: 0,
        };
      }
      
      if (trade.tradeType === 'buy') {
        positions[key].quantity += trade.quantity;
        positions[key].value += trade.totalValue;
      } else {
        positions[key].quantity -= trade.quantity;
        positions[key].value -= trade.totalValue;
      }
    });
    
    return Object.values(positions).filter(p => p.quantity > 0);
  },

  generateMockExternalPositions(source, systemPositions) {
    // Generate mock external positions with some breaks
    const external = [];
    
    systemPositions.forEach(pos => {
      // 90% match, 10% break
      const isBreak = faker.datatype.boolean({ probability: 0.1 });
      
      external.push({
        clientId: pos.clientId,
        portfolioId: pos.portfolioId,
        isin: pos.isin,
        quantity: isBreak 
          ? pos.quantity + faker.number.int({ min: -100, max: 100 })
          : pos.quantity,
        value: isBreak
          ? pos.value + faker.number.float({ min: -10000, max: 10000, fractionDigits: 2 })
          : pos.value,
      });
    });
    
    return external;
  },

  matchPositions(systemPositions, externalPositions) {
    const records = [];
    const systemMap = {};
    
    systemPositions.forEach(pos => {
      const key = `${pos.clientId}-${pos.portfolioId || 'default'}-${pos.isin}`;
      systemMap[key] = pos;
    });
    
    externalPositions.forEach(ext => {
      const key = `${ext.clientId}-${ext.portfolioId || 'default'}-${ext.isin}`;
      const system = systemMap[key];
      
      if (system) {
        const difference = ext.quantity - system.quantity;
        const valueDifference = ext.value - system.value;
        
        records.push({
          isin: ext.isin,
          clientId: ext.clientId,
          portfolioId: ext.portfolioId,
          systemQuantity: system.quantity,
          systemValue: system.value,
          externalQuantity: ext.quantity,
          externalValue: ext.value,
          difference,
          status: Math.abs(difference) > 0.01 || Math.abs(valueDifference) > 0.01 ? 'break' : 'matched',
        });
      } else {
        // Position in external but not in system
        records.push({
          isin: ext.isin,
          clientId: ext.clientId,
          portfolioId: ext.portfolioId,
          systemQuantity: 0,
          systemValue: 0,
          externalQuantity: ext.quantity,
          externalValue: ext.value,
          difference: ext.quantity,
          status: 'break',
        });
      }
    });
    
    // Check for system positions not in external
    systemPositions.forEach(pos => {
      const key = `${pos.clientId}-${pos.portfolioId || 'default'}-${pos.isin}`;
      const found = externalPositions.find(ext => 
        `${ext.clientId}-${ext.portfolioId || 'default'}-${ext.isin}` === key
      );
      
      if (!found) {
        records.push({
          isin: pos.isin,
          clientId: pos.clientId,
          portfolioId: pos.portfolioId,
          systemQuantity: pos.quantity,
          systemValue: pos.value,
          externalQuantity: 0,
          externalValue: 0,
          difference: -pos.quantity,
          status: 'break',
        });
      }
    });
    
    return records;
  },

  calculateSummary(records) {
    const summary = {
      totalRecords: records.length,
      matchedRecords: records.filter(r => r.status === 'matched').length,
      breakRecords: records.filter(r => r.status === 'break').length,
      totalValue: records.reduce((sum, r) => sum + r.systemValue, 0),
      differenceValue: records.reduce((sum, r) => sum + Math.abs(r.difference * (r.systemValue / r.systemQuantity || 0)), 0),
    };
    
    return summary;
  },

  async createReconciliationException(reconciliationId, record) {
    const exception = new Exception({
      exceptionId: `EXC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      category: 'reconciliation',
      severity: Math.abs(record.difference) > 1000 ? 'high' : 'medium',
      source: 'auto',
      relatedEntity: {
        entityType: 'reconciliation',
        entityId: reconciliationId,
      },
      description: `Reconciliation break: ${record.isin} - Difference: ${record.difference} units`,
      status: 'open',
    });
    
    await exception.save();
    return exception;
  },

  async processReconciliation(reconciliationId) {
    const reconciliation = await Reconciliation.findOne({ reconciliationId });
    if (!reconciliation) {
      throw new Error('Reconciliation not found');
    }
    
    if (reconciliation.status !== 'pending') {
      throw new Error(`Reconciliation cannot be processed from status: ${reconciliation.status}`);
    }
    
    reconciliation.status = 'processing';
    await reconciliation.save();
    
    // Auto-flag breaks (already done during import)
    // In production, additional processing logic here
    
    reconciliation.status = 'completed';
    await reconciliation.save();
    
    // Send email report if breaks exist
    if (reconciliation.summary.breakRecords > 0) {
      await this.sendReconciliationReport(reconciliation);
    }
    
    logger.info('Reconciliation processed', { reconciliationId, breaks: reconciliation.summary.breakRecords });
    
    return reconciliation;
  },

  async sendReconciliationReport(reconciliation) {
    const reportBody = `
      Reconciliation Report
        
      Reconciliation ID: ${reconciliation.reconciliationId}
      Date: ${reconciliation.reconciliationDate.toLocaleDateString()}
      Source: ${reconciliation.source}
      
      Summary:
      - Total Records: ${reconciliation.summary.totalRecords}
      - Matched: ${reconciliation.summary.matchedRecords}
      - Breaks: ${reconciliation.summary.breakRecords}
      - Difference Value: NGN ${reconciliation.summary.differenceValue.toLocaleString()}
      
      Please review the breaks and take appropriate action.
    `;
    
    // In production, send to configured recipients
    await mockSMTP.sendEmail(
      'operations@fsdh.com',
      `Reconciliation Report: ${reconciliation.reconciliationId}`,
      reportBody
    );
    
    reconciliation.reportGenerated = true;
    reconciliation.reportSent = true;
    await reconciliation.save();
  },

  async generateReport(reconciliationId) {
    const reconciliation = await Reconciliation.findOne({ reconciliationId });
    if (!reconciliation) {
      throw new Error('Reconciliation not found');
    }
    
    // In production, generate Excel/PDF report
    return {
      reconciliationId,
      report: {
        summary: reconciliation.summary,
        breaks: reconciliation.records.filter(r => r.status === 'break'),
        format: 'json', // In production: 'excel', 'pdf', 'csv'
      },
    };
  },
};

module.exports = reconciliationService;

