const Client = require('../../../shared/models/Client');
const mockAML = require('../../../shared/mocks/aml');
const mockFlexcube = require('../../../shared/mocks/flexcube');
const logger = require('../../../shared/config/logger');
const { faker } = require('@faker-js/faker');

const generateClientId = () => {
  return `CLIENT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

const clientService = {
  async getClients({ status, clientType, page, limit }) {
    const query = {};
    
    if (status) query.status = status;
    if (clientType) query.clientType = clientType;
    
    const skip = (page - 1) * limit;
    
    const [clients, total] = await Promise.all([
      Client.find(query).sort({ clientName: 1 }).skip(skip).limit(limit),
      Client.countDocuments(query),
    ]);
    
    return {
      clients,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  },

  async getClientById(clientId) {
    return Client.findOne({ clientId });
  },

  async createClient(clientData) {
    const clientId = generateClientId();
    
    // Validate KYC with AML (mock)
    const kycValidation = await mockAML.validateKYC({
      clientId,
      ...clientData.kycData,
    });
    
    const client = new Client({
      clientId,
      ...clientData,
      kycStatus: kycValidation.valid ? 'approved' : 'pending',
    });
    
    await client.save();
    
    logger.info('Client created', { clientId, name: client.clientName, kycStatus: client.kycStatus });
    
    return client;
  },

  async validateKYC(clientId, userId) {
    const client = await Client.findOne({ clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    // Re-validate with AML
    const kycValidation = await mockAML.validateKYC({
      clientId,
      ...client.kycData,
    });
    
    if (kycValidation.valid) {
      client.kycStatus = 'approved';
      client.approvedBy = userId;
    } else {
      client.kycStatus = 'rejected';
    }
    
    await client.save();
    
    logger.info('KYC validated', { clientId, status: client.kycStatus, userId });
    
    return client;
  },

  async syncWithFlexcube(clientId) {
    const client = await Client.findOne({ clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    // Sync account data from Flexcube (mock)
    const flexcubeData = await mockFlexcube.getAccountData(clientId);
    
    client.flexcubeAccountId = flexcubeData.accountId;
    await client.save();
    
    logger.info('Client synced with Flexcube', { clientId, accountId: flexcubeData.accountId });
    
    return {
      clientId,
      flexcubeAccountId: flexcubeData.accountId,
      balance: flexcubeData.balance,
      syncedAt: new Date(),
    };
  },

  async updateClient(clientId, updates, userId) {
    const client = await Client.findOne({ clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    if (client.status === 'closed') {
      throw new Error('Cannot update closed client');
    }
    
    Object.assign(client, updates);
    client.updatedAt = new Date();
    
    await client.save();
    
    logger.info('Client updated', { clientId, userId });
    
    return client;
  },

  async requestClosure(clientId, userId) {
    const client = await Client.findOne({ clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    if (client.status === 'closed') {
      throw new Error('Client already closed');
    }
    
    client.status = 'pending_closure';
    await client.save();
    
    logger.info('Client closure requested', { clientId, userId });
    
    return client;
  },

  async approveClosure(clientId, userId) {
    const client = await Client.findOne({ clientId });
    if (!client) {
      throw new Error('Client not found');
    }
    
    if (client.status !== 'pending_closure') {
      throw new Error('Client closure not requested');
    }
    
    client.status = 'closed';
    client.approvedBy = userId;
    await client.save();
    
    logger.info('Client closure approved', { clientId, userId });
    
    return client;
  },
};

module.exports = clientService;

