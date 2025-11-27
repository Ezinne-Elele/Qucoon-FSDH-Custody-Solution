require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const { connectDB, disconnectDB } = require('../shared/config/database');
const logger = require('../shared/config/logger');

// Models
const User = require('../shared/models/User');
const Client = require('../shared/models/Client');
const Instrument = require('../shared/models/Instrument');
const Trade = require('../shared/models/Trade');
const CorporateAction = require('../shared/models/CorporateAction');
const Exception = require('../shared/models/Exception');
const Reconciliation = require('../shared/models/Reconciliation');
const Billing = require('../shared/models/Billing');
const Collateral = require('../shared/models/Collateral');
const Instruction = require('../shared/models/Instruction');

const generateISIN = () => {
  return faker.string.alphanumeric(12).toUpperCase();
};

const seedUsers = async () => {
  logger.info('Seeding users...');
  
  const users = [
    {
      userId: 'ADMIN-001',
      email: 'admin@fsdh.com',
      password: 'Admin123!',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      mfaEnabled: true,
      isActive: true,
    },
    {
      userId: 'MAKER-001',
      email: 'maker@fsdh.com',
      password: 'Maker123!',
      firstName: 'Trade',
      lastName: 'Maker',
      role: 'maker',
      isActive: true,
    },
    {
      userId: 'CHECKER-001',
      email: 'checker@fsdh.com',
      password: 'Checker123!',
      firstName: 'Trade',
      lastName: 'Checker',
      role: 'checker',
      mfaEnabled: true,
      isActive: true,
    },
  ];
  
  for (const userData of users) {
    const existing = await User.findOne({ email: userData.email });
    if (!existing) {
      const user = new User(userData);
      await user.save();
      logger.info(`Created user: ${userData.email}`);
    }
  }
  
  // Generate additional random users
  for (let i = 0; i < 5; i++) {
    const user = new User({
      userId: `USER-${String(i + 1).padStart(3, '0')}`,
      email: faker.internet.email(),
      password: 'Password123!',
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      role: faker.helpers.arrayElement(['viewer', 'maker', 'checker']),
      isActive: true,
    });
    await user.save();
  }
  
  logger.info('Users seeded');
};

const seedClients = async () => {
  logger.info('Seeding clients...');
  
  for (let i = 0; i < 10; i++) {
    const portfolioValue = faker.number.float({ min: 5_000_000, max: 150_000_000, fractionDigits: 2 });
    const cashBalance = faker.number.float({ min: 500_000, max: 25_000_000, fractionDigits: 2 });

    const client = new Client({
      clientId: `CLIENT-${String(i + 1).padStart(3, '0')}`,
      clientName: faker.company.name(),
      clientType: faker.helpers.arrayElement(['individual', 'corporate', 'institutional']),
      kycStatus: faker.helpers.arrayElement(['approved', 'pending', 'approved']),
      kycData: {
        taxId: faker.string.alphanumeric(10),
        registrationNumber: faker.string.alphanumeric(8),
        address: faker.location.streetAddress(),
        phone: faker.phone.number(),
        email: faker.internet.email(),
        bankAccount: faker.finance.accountNumber(),
        identificationNumber: faker.string.alphanumeric(12),
      },
      portfolios: [{
        portfolioId: `PORT-${i + 1}`,
        portfolioName: `Portfolio ${i + 1}`,
        subAccounts: [{
          subAccountId: `SUB-${i + 1}-1`,
          subAccountName: `Sub Account 1`,
        }],
      }],
      status: 'active',
      portfolioValue,
      cashBalance,
      lastValuationDate: faker.date.recent({ days: 5 }),
      createdBy: 'ADMIN-001',
    });
    await client.save();
  }
  
  logger.info('Clients seeded');
};

const seedInstruments = async () => {
  logger.info('Seeding instruments...');
  
  const instrumentTypes = ['equity', 'bond', 'commodity', 'derivative', 'alternative'];
  const markets = ['NGX', 'FMDQ', 'AFEX', 'LCSF', 'CSCS'];
  
  for (let i = 0; i < 20; i++) {
    const instrument = new Instrument({
      isin: generateISIN(),
      instrumentName: `${faker.company.name()} ${faker.helpers.arrayElement(['Stock', 'Bond', 'Note'])}`,
      instrumentType: faker.helpers.arrayElement(instrumentTypes),
      market: faker.helpers.arrayElement(markets),
      currency: 'NGN',
      priceSource: faker.helpers.arrayElement(['NGX', 'CSCS', 'FMDQ', 'AFEX', 'manual']),
      currentPrice: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
      lastPriceUpdate: faker.date.recent({ days: 7 }),
      metadata: {
        issuer: faker.company.name(),
        maturityDate: faker.date.future({ years: 5 }),
        couponRate: faker.number.float({ min: 2, max: 10, fractionDigits: 2 }),
        faceValue: faker.number.int({ min: 100, max: 1000 }),
      },
      isActive: true,
      createdBy: 'ADMIN-001',
    });
    await instrument.save();
  }
  
  logger.info('Instruments seeded');
};

const seedTrades = async () => {
  logger.info('Seeding trades...');
  
  const clients = await Client.find({ status: 'active' });
  const instruments = await Instrument.find({ isActive: true });
  
  if (clients.length === 0 || instruments.length === 0) {
    logger.warn('No clients or instruments found, skipping trade seeding');
    return;
  }
  
  for (let i = 0; i < 50; i++) {
    const client = faker.helpers.arrayElement(clients);
    const instrument = faker.helpers.arrayElement(instruments);
    const tradeDate = faker.date.recent({ days: 30 });
    const settlementDate = new Date(tradeDate.getTime() + 2 * 24 * 60 * 60 * 1000); // T+2
    
    const quantity = faker.number.int({ min: 100, max: 10000 });
    const price = instrument.currentPrice || faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
    const totalValue = quantity * price;
    
    const statuses = ['draft', 'validated', 'matched', 'settled', 'closed'];
    const weights = [0.1, 0.15, 0.15, 0.4, 0.2];
    const status = faker.helpers.weightedArrayElement(statuses.map((s, i) => ({ value: s, weight: weights[i] })));
    
    const trade = new Trade({
      tradeId: `TRADE-${Date.now()}-${i}`,
      clientId: client.clientId,
      portfolioId: client.portfolios[0]?.portfolioId,
      subAccountId: client.portfolios[0]?.subAccounts[0]?.subAccountId,
      isin: instrument.isin,
      tradeDate,
      settlementDate,
      tradeType: faker.helpers.arrayElement(['buy', 'sell']),
      quantity,
      price,
      totalValue,
      counterparty: faker.company.name(),
      status,
      swiftStatus: status === 'settled' ? 'confirmed' : 'pending',
      createdBy: 'MAKER-001',
      validatedBy: status !== 'draft' ? 'CHECKER-001' : undefined,
      settledBy: status === 'settled' ? 'CHECKER-001' : undefined,
    });
    
    trade.lifecycleHistory = [{
      status: 'draft',
      timestamp: tradeDate,
      userId: 'MAKER-001',
      notes: 'Trade created',
    }];
    
    if (status !== 'draft') {
      trade.lifecycleHistory.push({
        status: 'validated',
        timestamp: new Date(tradeDate.getTime() + 60 * 60 * 1000),
        userId: 'CHECKER-001',
        notes: 'Trade validated',
      });
    }
    
    if (['matched', 'settled', 'closed'].includes(status)) {
      trade.lifecycleHistory.push({
        status: 'matched',
        timestamp: new Date(tradeDate.getTime() + 2 * 60 * 60 * 1000),
        userId: 'CHECKER-001',
        notes: 'Trade matched',
      });
    }
    
    if (['settled', 'closed'].includes(status)) {
      trade.lifecycleHistory.push({
        status: 'settled',
        timestamp: settlementDate,
        userId: 'CHECKER-001',
        notes: 'Trade settled',
      });
    }
    
    await trade.save();
  }
  
  logger.info('Trades seeded');
};

const seedInstructions = async () => {
  logger.info('Seeding instructions...');

  const clients = await Client.find({ status: 'active' });
  const instruments = await Instrument.find({ isActive: true });

  if (clients.length === 0 || instruments.length === 0) {
    logger.warn('No clients or instruments found, skipping instruction seeding');
    return;
  }

  const statuses = ['draft', 'submitted', 'pending_approval', 'approved', 'rejected', 'completed'];
  const statusWeights = [0.2, 0.15, 0.25, 0.2, 0.1, 0.1];

  for (let i = 0; i < 25; i++) {
    const client = faker.helpers.arrayElement(clients);
    const instrument = faker.helpers.arrayElement(instruments);
    const quantity = faker.number.int({ min: 100, max: 5000 });
    const price = instrument.currentPrice || faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
    const status = faker.helpers.weightedArrayElement(
      statuses.map((value, idx) => ({ value, weight: statusWeights[idx] }))
    );

    const instruction = new Instruction({
      instructionId: `INSTR-${Date.now()}-${i}`,
      clientId: client.clientId,
      portfolioId: client.portfolios[0]?.portfolioId,
      subAccountId: client.portfolios[0]?.subAccounts[0]?.subAccountId,
      isin: instrument.isin,
      instrumentName: instrument.instrumentName,
      instructionType: faker.helpers.arrayElement(['buy', 'sell', 'cash_transfer']),
      quantity,
      price,
      amount: quantity * price,
      priority: faker.helpers.arrayElement(['normal', 'high', 'urgent']),
      settlementDate: faker.date.future({ days: 5 }),
      dueDate: faker.date.future({ days: 10 }),
      status,
      createdBy: 'MAKER-001',
      makerComments: 'Auto-generated instruction',
      history: [{
        status: 'draft',
        timestamp: faker.date.recent({ days: 15 }),
        userId: 'MAKER-001',
        notes: 'Instruction created',
      }],
    });

    if (['submitted', 'pending_approval', 'approved', 'rejected', 'completed'].includes(status)) {
      instruction.history.push({
        status: 'pending_approval',
        timestamp: faker.date.recent({ days: 10 }),
        userId: 'MAKER-001',
        notes: 'Submitted for approval',
      });
      instruction.submittedBy = 'MAKER-001';
    }

    if (['approved', 'completed'].includes(status)) {
      instruction.history.push({
        status: 'approved',
        timestamp: faker.date.recent({ days: 7 }),
        userId: 'CHECKER-001',
        notes: 'Approved by checker',
      });
      instruction.approvedBy = 'CHECKER-001';
    }

    if (status === 'rejected') {
      instruction.history.push({
        status: 'rejected',
        timestamp: faker.date.recent({ days: 5 }),
        userId: 'CHECKER-001',
        notes: 'Rejected - limit exceeded',
      });
      instruction.rejectionReason = 'Limit exceeded';
      instruction.checkerComments = 'Limit exceeded';
    }

    if (status === 'completed') {
      instruction.history.push({
        status: 'completed',
        timestamp: faker.date.recent({ days: 3 }),
        userId: 'CHECKER-001',
        notes: 'Instruction completed',
      });
      instruction.completedBy = 'CHECKER-001';
    }

    await instruction.save();
  }

  logger.info('Instructions seeded');
};

const seedCorporateActions = async () => {
  logger.info('Seeding corporate actions...');
  
  const instruments = await Instrument.find({ isActive: true, instrumentType: 'equity' });
  
  for (let i = 0; i < 15; i++) {
    const instrument = faker.helpers.arrayElement(instruments);
    const recordDate = faker.date.future({ days: 60 });
    
    const action = new CorporateAction({
      actionId: `CA-${Date.now()}-${i}`,
      isin: instrument.isin,
      actionType: faker.helpers.arrayElement(['dividend', 'bonus', 'rights', 'split']),
      announcementDate: faker.date.recent({ days: 30 }),
      exDate: new Date(recordDate.getTime() - 1 * 24 * 60 * 60 * 1000),
      recordDate,
      paymentDate: new Date(recordDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      source: faker.helpers.arrayElement(['SWIFT', 'NGX', 'CSCS', 'manual']),
      details: {
        rate: faker.number.float({ min: 0.1, max: 10, fractionDigits: 2 }),
        amount: faker.number.float({ min: 100, max: 1000, fractionDigits: 2 }),
        currency: 'NGN',
      },
      status: faker.helpers.arrayElement(['pending', 'active', 'closed']),
      createdBy: 'ADMIN-001',
    });
    
    await action.save();
  }
  
  logger.info('Corporate actions seeded');
};

const seedExceptions = async () => {
  logger.info('Seeding exceptions...');
  
  for (let i = 0; i < 10; i++) {
    const exception = new Exception({
      exceptionId: `EXC-${Date.now()}-${i}`,
      category: faker.helpers.arrayElement(['trade_settlement', 'reconciliation', 'corporate_action', 'billing', 'system']),
      severity: faker.helpers.arrayElement(['low', 'medium', 'high']),
      source: 'auto',
      description: faker.lorem.sentence(),
      status: faker.helpers.arrayElement(['open', 'assigned', 'in_progress', 'resolved']),
      assignedTo: faker.helpers.arrayElement(['settlement-team', 'reconciliation-team', 'operations-team']),
      sla: {
        targetResolutionTime: faker.date.future({ days: 1 }),
      },
    });
    
    exception.history.push({
      action: 'created',
      userId: 'SYSTEM',
      timestamp: new Date(),
      notes: 'Exception auto-created',
    });
    
    await exception.save();
  }
  
  logger.info('Exceptions seeded');
};

const seedReconciliations = async () => {
  logger.info('Seeding reconciliations...');
  
  for (let i = 0; i < 5; i++) {
    const reconciliation = new Reconciliation({
      reconciliationId: `REC-${Date.now()}-${i}`,
      reconciliationType: 'position',
      source: faker.helpers.arrayElement(['CSCS', 'NGX', 'Flexcube']),
      reconciliationDate: faker.date.recent({ days: 7 }),
      fileReference: `FILE-${Date.now()}`,
      records: [],
      summary: {
        totalRecords: 100,
        matchedRecords: 95,
        breakRecords: 5,
        totalValue: faker.number.float({ min: 1000000, max: 10000000, fractionDigits: 2 }),
        differenceValue: faker.number.float({ min: 10000, max: 100000, fractionDigits: 2 }),
      },
      status: faker.helpers.arrayElement(['pending', 'processing', 'completed']),
      createdBy: 'ADMIN-001',
    });
    
    await reconciliation.save();
  }
  
  logger.info('Reconciliations seeded');
};

const seedBilling = async () => {
  logger.info('Seeding billing...');
  
  const clients = await Client.find({ status: 'active' });
  
  for (let i = 0; i < 10; i++) {
    const client = faker.helpers.arrayElement(clients);
    const startDate = faker.date.recent({ days: 60 });
    const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const subtotal = faker.number.float({ min: 50000, max: 500000, fractionDigits: 2 });
    const tax = subtotal * 0.075;
    const total = subtotal + tax;
    
    const invoice = new Billing({
      invoiceId: `INV-${Date.now()}-${i}`,
      clientId: client.clientId,
      invoiceDate: endDate,
      dueDate: new Date(endDate.getTime() + 30 * 24 * 60 * 60 * 1000),
      period: { startDate, endDate },
      feeItems: [{
        feeType: 'custody',
        description: 'Custody fee',
        quantity: 1,
        rate: 0.15,
        amount: subtotal * 0.7,
        templateId: 'custody-template',
      }, {
        feeType: 'transaction',
        description: 'Transaction fees',
        quantity: faker.number.int({ min: 5, max: 20 }),
        rate: 0.05,
        amount: subtotal * 0.3,
        templateId: 'transaction-template',
      }],
      subtotal,
      tax,
      total,
      status: faker.helpers.arrayElement(['draft', 'sent', 'paid']),
      createdBy: 'ADMIN-001',
    });
    
    await invoice.save();
  }
  
  logger.info('Billing seeded');
};

const seedCollateral = async () => {
  logger.info('Seeding collateral...');
  
  const clients = await Client.find({ status: 'active' });
  const instruments = await Instrument.find({ isActive: true });
  
  for (let i = 0; i < 5; i++) {
    const client = faker.helpers.arrayElement(clients);
    const instrument = faker.helpers.arrayElement(instruments);
    
    const lien = new Collateral({
      lienId: `LIEN-${Date.now()}-${i}`,
      clientId: client.clientId,
      portfolioId: client.portfolios[0]?.portfolioId,
      isin: instrument.isin,
      quantity: faker.number.int({ min: 1000, max: 10000 }),
      haircut: faker.number.int({ min: 0, max: 20 }),
      marketValue: instrument.currentPrice || 100,
      collateralValue: faker.number.float({ min: 50000, max: 500000, fractionDigits: 2 }),
      instructionType: 'pledge',
      status: faker.helpers.arrayElement(['pending', 'active']),
      restrictions: {
        preventMovement: true,
        preventSale: false,
      },
      approvedBy: faker.helpers.arrayElement(['CHECKER-001', 'ADMIN-001']),
    });
    
    lien.history.push({
      action: 'created',
      userId: 'MAKER-001',
      timestamp: new Date(),
      notes: 'Lien created',
    });
    
    await lien.save();
  }
  
  logger.info('Collateral seeded');
};

const seed = async () => {
  try {
    await connectDB();
    
    logger.info('Starting database seeding...');
    
    // Clear existing data so duplicate keys don't break seeding
    logger.info('Clearing existing data...');
    await Promise.all([
      Instruction.deleteMany({}),
      Trade.deleteMany({}),
      CorporateAction.deleteMany({}),
      Exception.deleteMany({}),
      Reconciliation.deleteMany({}),
      Billing.deleteMany({}),
      Collateral.deleteMany({}),
    ]);
    await Promise.all([
      User.deleteMany({}),
      Client.deleteMany({}),
      Instrument.deleteMany({}),
    ]);
    
    await seedUsers();
    await seedClients();
    await seedInstruments();
    await seedTrades();
    await seedInstructions();
    await seedCorporateActions();
    await seedExceptions();
    await seedReconciliations();
    await seedBilling();
    await seedCollateral();
    
    logger.info('Database seeding completed successfully!');
    
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};

seed();

