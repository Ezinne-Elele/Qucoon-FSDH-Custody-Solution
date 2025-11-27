const CorporateAction = require('../../../shared/models/CorporateAction');
const Client = require('../../../shared/models/Client');
const Trade = require('../../../shared/models/Trade');
const mockSWIFT = require('../../../shared/mocks/swift');
const mockCSCS = require('../../../shared/mocks/cscs');
const mockNGX = require('../../../shared/mocks/ngx');
const mockSMTP = require('../../../shared/mocks/smtp');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateActionId = () => {
  return `CA-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const calculateEntitlement = (action, holdingQuantity) => {
  let entitlementQuantity = 0;
  let entitlementValue = 0;
  
  switch (action.actionType) {
    case 'dividend':
      entitlementQuantity = holdingQuantity;
      entitlementValue = holdingQuantity * (action.details.rate || action.details.amount || 0);
      break;
    case 'bonus':
      // Example: 1:2 bonus means 1 share for every 2 held
      const bonusRatio = action.details.ratio ? action.details.ratio.split(':').map(Number) : [1, 1];
      entitlementQuantity = Math.floor((holdingQuantity * bonusRatio[0]) / bonusRatio[1]);
      entitlementValue = 0; // Bonus shares have no cash value
      break;
    case 'rights':
      // Similar to bonus but with subscription price
      const rightsRatio = action.details.ratio ? action.details.ratio.split(':').map(Number) : [1, 1];
      entitlementQuantity = Math.floor((holdingQuantity * rightsRatio[0]) / rightsRatio[1]);
      entitlementValue = entitlementQuantity * (action.details.amount || 0);
      break;
    case 'split':
      // Example: 2:1 split means 2 shares for every 1 held
      const splitRatio = action.details.ratio ? action.details.ratio.split(':').map(Number) : [1, 1];
      entitlementQuantity = Math.floor((holdingQuantity * splitRatio[0]) / splitRatio[1]) - holdingQuantity;
      entitlementValue = 0;
      break;
    default:
      entitlementQuantity = 0;
      entitlementValue = 0;
  }
  
  return { entitlementQuantity, entitlementValue };
};

const corporateActionService = {
  async getCorporateActions({ isin, actionType, status, startDate, endDate, page, limit }) {
    const query = {};
    
    if (isin) query.isin = isin.toUpperCase();
    if (actionType) query.actionType = actionType;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.recordDate = {};
      if (startDate) query.recordDate.$gte = new Date(startDate);
      if (endDate) query.recordDate.$lte = new Date(endDate);
    }
    
    const skip = (page - 1) * limit;
    
    const [actions, total] = await Promise.all([
      CorporateAction.find(query).sort({ recordDate: -1 }).skip(skip).limit(limit),
      CorporateAction.countDocuments(query),
    ]);
    
    return {
      actions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getCorporateActionById(actionId) {
    return CorporateAction.findOne({ actionId });
  },

  async createCorporateAction(actionData) {
    const action = new CorporateAction({
      actionId: generateActionId(),
      ...actionData,
      isin: actionData.isin.toUpperCase(),
      status: 'pending',
    });
    
    await action.save();
    
    logger.info('Corporate action created', { actionId: action.actionId, isin: action.isin });
    
    return action;
  },

  async fetchExternalActions(source, date) {
    let result;
    
    switch (source) {
      case 'SWIFT':
        result = await mockSWIFT.getCorporateActions(date);
        break;
      case 'CSCS':
        result = await mockCSCS.getCorporateActions(null, date);
        break;
      case 'NGX':
        result = await mockNGX.getCorporateActions(date);
        break;
      default:
        throw new Error(`Unknown source: ${source}`);
    }
    
    if (!result.success || !result.actions) {
      return { fetched: 0, created: 0, errors: [] };
    }
    
    let created = 0;
    const errors = [];
    
    for (const actionData of result.actions) {
      try {
        // Check if action already exists
        const existing = await CorporateAction.findOne({ 
          isin: actionData.isin,
          recordDate: actionData.recordDate,
          actionType: actionData.actionType,
        });
        
        if (!existing) {
          await this.createCorporateAction({
            ...actionData,
            source: source,
            sourceReference: actionData.actionId,
          });
          created++;
        }
      } catch (error) {
        errors.push({ actionId: actionData.actionId, error: error.message });
        logger.error('Error creating corporate action from external source', { error: error.message });
      }
    }
    
    return {
      fetched: result.actions.length,
      created,
      errors,
    };
  },

  async calculateEntitlements(actionId) {
    const action = await CorporateAction.findOne({ actionId });
    if (!action) {
      throw new Error('Corporate action not found');
    }
    
    // Get all clients with holdings in this ISIN
    // For demo, we'll use a simplified approach - get from trades
    const trades = await Trade.find({ 
      isin: action.isin,
      status: { $in: ['settled', 'closed'] },
      tradeDate: { $lte: action.recordDate },
    });
    
    // Calculate holdings per client/portfolio
    const holdings = {};
    trades.forEach(trade => {
      const key = `${trade.clientId}-${trade.portfolioId || 'default'}`;
      if (!holdings[key]) {
        holdings[key] = {
          clientId: trade.clientId,
          portfolioId: trade.portfolioId,
          quantity: 0,
        };
      }
      
      if (trade.tradeType === 'buy') {
        holdings[key].quantity += trade.quantity;
      } else {
        holdings[key].quantity -= trade.quantity;
      }
    });
    
    // Calculate entitlements
    action.clientEntitlements = [];
    for (const key in holdings) {
      const holding = holdings[key];
      if (holding.quantity > 0) {
        const { entitlementQuantity, entitlementValue } = calculateEntitlement(action, holding.quantity);
        
        action.clientEntitlements.push({
          clientId: holding.clientId,
          portfolioId: holding.portfolioId,
          holdingQuantity: holding.quantity,
          entitlementQuantity,
          entitlementValue,
          electionStatus: 'pending',
          notified: false,
        });
      }
    }
    
    action.status = 'active';
    await action.save();
    
    logger.info('Entitlements calculated', { actionId, entitlements: action.clientEntitlements.length });
    
    return action;
  },

  async notifyClients(actionId) {
    const action = await CorporateAction.findOne({ actionId });
    if (!action) {
      throw new Error('Corporate action not found');
    }
    
    if (action.clientEntitlements.length === 0) {
      throw new Error('No entitlements to notify. Calculate entitlements first.');
    }
    
    const clients = await Client.find({ 
      clientId: { $in: action.clientEntitlements.map(e => e.clientId) },
    });
    
    const clientMap = {};
    clients.forEach(client => {
      clientMap[client.clientId] = client;
    });
    
    let notified = 0;
    const errors = [];
    
    for (const entitlement of action.clientEntitlements) {
      try {
        const client = clientMap[entitlement.clientId];
        if (!client || !client.kycData?.email) {
          errors.push({ clientId: entitlement.clientId, error: 'Client email not found' });
          continue;
        }
        
        const emailBody = `
          Corporate Action Notification
        
          Action Type: ${action.actionType.toUpperCase()}
          ISIN: ${action.isin}
          Record Date: ${action.recordDate.toLocaleDateString()}
          Ex-Date: ${action.exDate.toLocaleDateString()}
          
          Your Holding: ${entitlement.holdingQuantity} units
          Your Entitlement: ${entitlement.entitlementQuantity} units
          Entitlement Value: NGN ${entitlement.entitlementValue.toLocaleString()}
          
          Please respond by ${action.recordDate.toLocaleDateString()}.
        `;
        
        await mockSMTP.sendEmail(
          client.kycData.email,
          `Corporate Action: ${action.actionType} - ${action.isin}`,
          emailBody
        );
        
        entitlement.notified = true;
        entitlement.notifiedAt = new Date();
        notified++;
      } catch (error) {
        errors.push({ clientId: entitlement.clientId, error: error.message });
        logger.error('Error notifying client', { clientId: entitlement.clientId, error: error.message });
      }
    }
    
    await action.save();
    
    logger.info('Clients notified', { actionId, notified, errors: errors.length });
    
    return {
      actionId,
      notified,
      errors,
    };
  },

  async updateCorporateAction(actionId, updates, userId) {
    const action = await CorporateAction.findOne({ actionId });
    if (!action) {
      throw new Error('Corporate action not found');
    }
    
    if (action.status === 'closed') {
      throw new Error('Cannot update closed corporate action');
    }
    
    Object.assign(action, updates);
    action.updatedAt = new Date();
    
    await action.save();
    
    logger.info('Corporate action updated', { actionId, userId });
    
    return action;
  },
};

module.exports = corporateActionService;

