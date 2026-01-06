require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const { connectDB, disconnectDB } = require('../shared/config/database');
const logger = require('../shared/config/logger');

// Models
const User = require('../shared/models/User');
const Client = require('../shared/models/Client');
const Account = require('../shared/models/Account');
const Holding = require('../shared/models/Holding');
const CashBalance = require('../shared/models/CashBalance');
const Instrument = require('../shared/models/Instrument');
const Trade = require('../shared/models/Trade');
const CorporateAction = require('../shared/models/CorporateAction');
const Exception = require('../shared/models/Exception');
const Reconciliation = require('../shared/models/Reconciliation');
const Billing = require('../shared/models/Billing');
const Collateral = require('../shared/models/Collateral');
const Instruction = require('../shared/models/Instruction');
const SettlementInstruction = require('../shared/models/SettlementInstruction');
const Counterparty = require('../shared/models/Counterparty');
const AccountClosureRequest = require('../shared/models/AccountClosureRequest');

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
      permissions: ['approve_instructions', 'approve_account_closures', 'manage_users', 'view_all', 'manage_settings'],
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
      permissions: ['create_trades', 'view_trades'],
      isActive: true,
    },
    {
      userId: 'CHECKER-001',
      email: 'checker@fsdh.com',
      password: 'Checker123!',
      firstName: 'Trade',
      lastName: 'Checker',
      role: 'checker',
      permissions: ['approve_instructions', 'view_all'],
      mfaEnabled: true,
      isActive: true,
    },
    {
      userId: 'USER-EZINNE',
      email: 'ezinne.elele@fsdh.com',
      password: 'Ezinne123!',
      firstName: 'Ezinne',
      lastName: 'Elele',
      role: 'checker',
      permissions: ['approve_instructions', 'view_all'],
      isActive: true,
    },
    {
      userId: 'USER-ALIU',
      email: 'aliu.muibi@fsdh.com',
      password: 'Aliu123!',
      firstName: 'Aliu',
      lastName: 'Muibi',
      role: 'maker',
      permissions: ['create_trades', 'view_trades'],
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
  
  const portfolioNames = ['Core Holdings', 'Liquidity Sleeve', 'Growth Portfolio', 'Income Portfolio'];
  const subAccountTypes = ['NGX-CUSTODY', 'CSCS-SETTLEMENT', 'FX-ALT', 'BOND-CUSTODY'];
  
  for (let i = 0; i < 10; i++) {
    const cashBalance = faker.number.float({ min: 500_000, max: 25_000_000, fractionDigits: 2 });

    const assetSplits = [0.4, 0.35, 0.25];
    const baseValue = faker.number.float({ min: 5_000_000, max: 150_000_000, fractionDigits: 2 });
    const assets = [
      {
        name: 'FGN Bond',
        isin: `NGFGN-${faker.string.alphanumeric(6).toUpperCase()}`,
        assetType: 'bond',
        value: Math.round(baseValue * assetSplits[0]),
        currency: 'NGN',
      },
      {
        name: 'Blue Chip Equity',
        isin: `NGEQT-${faker.string.alphanumeric(6).toUpperCase()}`,
        assetType: 'equity',
        value: Math.round(baseValue * assetSplits[1]),
        currency: 'NGN',
      },
      {
        name: 'Liquidity Fund',
        isin: `NGFUND-${faker.string.alphanumeric(6).toUpperCase()}`,
        assetType: 'fund',
        value: Math.max(0, Math.round(baseValue * assetSplits[2])),
        currency: 'NGN',
      },
    ];
    const assetsTotal = assets.reduce((sum, a) => sum + a.value, 0);
    const portfolioValue = assetsTotal;

    // Create multiple portfolios with hierarchy
    const numPortfolios = faker.number.int({ min: 2, max: 4 });
    const portfolios = [];
    
    for (let p = 0; p < numPortfolios; p++) {
      const portfolioName = portfolioNames[p] || `Portfolio ${p + 1}`;
      const numSubAccounts = faker.number.int({ min: 2, max: 4 });
      const subAccounts = [];
      
      for (let s = 0; s < numSubAccounts; s++) {
        const subAccountType = subAccountTypes[s % subAccountTypes.length];
        subAccounts.push({
          subAccountId: `${subAccountType}-${i + 1}-${p + 1}-${s + 1}`,
          subAccountName: `${subAccountType}-${s + 1}`,
        });
      }
      
      // Distribute AUM across portfolios
      const portfolioAUM = Math.round(portfolioValue * (p === numPortfolios - 1 ? 1 - (p * 0.3) : 0.3));
      
      portfolios.push({
        portfolioId: `PF-${i + 1}-${p + 1}`,
        portfolioName,
        aum: portfolioAUM,
        subAccounts,
      });
    }

    // Set hierarchy level (some clients are parent, some are child)
    const isParent = i < 3;
    const hierarchy = isParent ? {
      parentClientId: null,
      level: 0,
    } : {
      parentClientId: `CLIENT-${String((i % 3) + 1).padStart(3, '0')}`,
      level: 1,
    };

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
      assets,
      portfolios,
      hierarchy,
      status: i === 3 ? 'pending_closure' : 'active',
      portfolioValue,
      cashBalance,
      lastValuationDate: faker.date.recent({ days: 5 }),
      createdBy: 'ADMIN-001',
      accountManager: faker.person.fullName(),
      contactEmail: faker.internet.email(),
      contactPhone: faker.phone.number(),
      address: faker.location.city() + ', ' + faker.location.country(),
    });
    await client.save();
  }
  
  logger.info('Clients seeded');
};

const seedAccounts = async () => {
  logger.info('Seeding accounts...');
  
  const clients = await Client.find({ status: 'active' });
  
  if (clients.length === 0) {
    logger.warn('No clients found, skipping account seeding');
    return;
  }
  
  for (const client of clients) {
    // Create main securities account
    const securitiesAccount = new Account({
      accountId: `ACC-${client.clientId}-SEC`,
      clientId: client.clientId,
      portfolioId: client.portfolios[0]?.portfolioId,
      accountName: `${client.clientName} - Securities Account`,
      accountType: 'securities',
      accountStatus: client.kycStatus === 'approved' ? 'active' : 'pending_kyc',
      kycStatus: client.kycStatus,
      tradeLimits: {
        maxTradeSize: faker.number.int({ min: 10000, max: 1000000 }),
        maxDailyVolume: faker.number.int({ min: 100000, max: 10000000 }),
        maxPositionValue: faker.number.float({ min: 1000000, max: 100000000, fractionDigits: 2 }),
        concentrationLimit: faker.number.float({ min: 5, max: 30, fractionDigits: 2 }),
      },
      priceLimits: {
        maxPriceDeviation: faker.number.float({ min: 5, max: 20, fractionDigits: 2 }),
        minPrice: faker.number.float({ min: 1, max: 10, fractionDigits: 2 }),
        maxPrice: faker.number.float({ min: 100, max: 10000, fractionDigits: 2 }),
      },
      periodLimits: {
        maxSettlementDays: faker.number.int({ min: 3, max: 7 }),
        minSettlementDays: 1,
      },
      cscsAccountNumber: `CSCS-${faker.string.numeric(8)}`,
      cscsParticipantCode: 'FSDH',
      flexcubeAccountId: `FC-${faker.string.alphanumeric(10)}`,
      currency: 'NGN',
      createdBy: 'ADMIN-001',
    });
    await securitiesAccount.save();
    
    // Create cash account
    const cashAccount = new Account({
      accountId: `ACC-${client.clientId}-CASH`,
      clientId: client.clientId,
      portfolioId: client.portfolios[0]?.portfolioId,
      accountName: `${client.clientName} - Cash Account`,
      accountType: 'cash',
      accountStatus: client.kycStatus === 'approved' ? 'active' : 'pending_kyc',
      kycStatus: client.kycStatus,
      flexcubeAccountId: `FC-CASH-${faker.string.alphanumeric(10)}`,
      currency: 'NGN',
      createdBy: 'ADMIN-001',
    });
    await cashAccount.save();
  }
  
  logger.info('Accounts seeded');
};

const seedHoldings = async () => {
  logger.info('Seeding holdings...');
  
  const accounts = await Account.find({ accountType: 'securities', accountStatus: 'active' });
  const instruments = await Instrument.find({ isActive: true });
  
  if (accounts.length === 0 || instruments.length === 0) {
    logger.warn('No accounts or instruments found, skipping holding seeding');
    return;
  }
  
  // Create holdings for each account with random instruments
  for (const account of accounts) {
    // Each account gets 3-8 different instruments
    const numHoldings = faker.number.int({ min: 3, max: 8 });
    const selectedInstruments = faker.helpers.arrayElements(instruments, numHoldings);
    
    for (const instrument of selectedInstruments) {
      const quantity = faker.number.int({ min: 1000, max: 100000 });
      const price = instrument.currentPrice || faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
      const value = quantity * price;
      const averageCost = price * faker.number.float({ min: 0.9, max: 1.1, fractionDigits: 2 });
      
      const holding = new Holding({
        accountId: account.accountId,
        clientId: account.clientId,
        portfolioId: account.portfolioId,
        isin: instrument.isin,
        quantity,
        value,
        averageCost,
        lastPrice: price,
        lastPriceUpdate: faker.date.recent({ days: 7 }),
        dateUpdated: faker.date.recent({ days: 7 }),
        lots: [{
          quantity,
          cost: averageCost,
          acquisitionDate: faker.date.past({ years: 1 }),
          tradeId: `TRADE-${faker.string.alphanumeric(8)}`,
        }],
        metadata: {
          instrumentName: instrument.instrumentName,
          instrumentType: instrument.instrumentType,
          currency: instrument.currency || 'NGN',
        },
      });
      await holding.save();
    }
  }
  
  logger.info('Holdings seeded');
};

const seedCashBalances = async () => {
  logger.info('Seeding cash balances...');
  
  const accounts = await Account.find({ accountType: 'cash', accountStatus: 'active' });
  
  if (accounts.length === 0) {
    logger.warn('No cash accounts found, skipping cash balance seeding');
    return;
  }
  
  for (const account of accounts) {
    const balance = faker.number.float({ min: 0, max: 50000000, fractionDigits: 2 });
    const availableBalance = balance * faker.number.float({ min: 0.8, max: 1.0, fractionDigits: 2 });
    const pendingDebits = faker.number.float({ min: 0, max: balance * 0.1, fractionDigits: 2 });
    const pendingCredits = faker.number.float({ min: 0, max: balance * 0.05, fractionDigits: 2 });
    
    const cashBalance = new CashBalance({
      accountId: account.accountId,
      clientId: account.clientId,
      portfolioId: account.portfolioId,
      currency: account.currency || 'NGN',
      balance,
      availableBalance,
      pendingDebits,
      pendingCredits,
      lastUpdatedTimestamp: faker.date.recent({ days: 1 }),
      flexcubeBalance: balance * faker.number.float({ min: 0.99, max: 1.01, fractionDigits: 2 }),
      flexcubeLastSync: faker.date.recent({ days: 1 }),
      reconciliationStatus: faker.helpers.arrayElement(['matched', 'break', 'pending']),
      lastReconciliationDate: faker.date.recent({ days: 1 }),
      metadata: {
        accountName: account.accountName,
        accountType: account.accountType,
      },
    });
    await cashBalance.save();
  }
  
  logger.info('Cash balances seeded');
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
  
  const accounts = await Account.find({ accountType: 'securities', accountStatus: 'active' });
  const instruments = await Instrument.find({ isActive: true });
  
  if (accounts.length === 0 || instruments.length === 0) {
    logger.warn('No accounts or instruments found, skipping trade seeding');
    return;
  }
  
  for (let i = 0; i < 50; i++) {
    const account = faker.helpers.arrayElement(accounts);
    const instrument = faker.helpers.arrayElement(instruments);
    const tradeDate = faker.date.recent({ days: 30 });
    const settlementDate = new Date(tradeDate.getTime() + 2 * 24 * 60 * 60 * 1000); // T+2
    
    const quantity = faker.number.int({ min: 100, max: 10000 });
    const price = instrument.currentPrice || faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
    const totalValue = quantity * price;
    
    const statuses = ['draft', 'validated', 'matched', 'settlement_pending', 'settled', 'closed'];
    const weights = [0.1, 0.15, 0.15, 0.1, 0.3, 0.2];
    const status = faker.helpers.weightedArrayElement(statuses.map((s, i) => ({ value: s, weight: weights[i] })));
    
    const trade = new Trade({
      tradeId: `TRADE-${Date.now()}-${i}`,
      accountId: account.accountId,
      clientId: account.clientId,
      portfolioId: account.portfolioId,
      isin: instrument.isin,
      tradeDate,
      settlementDate,
      tradeType: faker.helpers.arrayElement(['buy', 'sell']),
      quantity,
      price,
      totalValue,
      counterparty: faker.company.name(),
      counterpartyId: faker.string.alphanumeric(8).toUpperCase(),
      brokerId: faker.string.alphanumeric(6).toUpperCase(),
      brokerName: faker.company.name(),
      status,
      settlementStatus: ['matched', 'settlement_pending', 'settled'].includes(status) ? 'matched' : undefined,
      settlementMode: 'DVP',
      settlementCurrency: 'NGN',
      settlementLocation: instrument.market === 'NGX' || instrument.market === 'FMDQ' ? 'domestic' : 'international',
      swiftStatus: status === 'settled' ? 'confirmed' : status === 'settlement_pending' ? 'sent' : 'pending',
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
    
    if (['matched', 'settlement_pending', 'settled', 'closed'].includes(status)) {
      trade.lifecycleHistory.push({
        status: 'matched',
        timestamp: new Date(tradeDate.getTime() + 2 * 60 * 60 * 1000),
        userId: 'CHECKER-001',
        notes: 'Trade matched',
      });
    }
    
    if (['settlement_pending', 'settled', 'closed'].includes(status)) {
      trade.lifecycleHistory.push({
        status: 'settlement_pending',
        timestamp: new Date(tradeDate.getTime() + 3 * 60 * 60 * 1000),
        userId: 'CHECKER-001',
        notes: 'Settlement instruction sent',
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
    
    if (status === 'closed') {
      trade.lifecycleHistory.push({
        status: 'closed',
        timestamp: new Date(settlementDate.getTime() + 24 * 60 * 60 * 1000),
        userId: 'CHECKER-001',
        notes: 'Trade closed',
      });
    }
    
    // Add settlement instruction IDs
    if (['settlement_pending', 'settled', 'closed'].includes(status)) {
      if (trade.settlementLocation === 'domestic') {
        trade.cscsRef = `CSCS-${Date.now()}-${i}`;
        trade.cscsStatus = status === 'settled' ? 'settled' : 'sent';
        trade.settlementInstructionId = trade.cscsRef;
      } else {
        trade.swiftMessageId = `SWIFT-${Date.now()}-${i}`;
        trade.settlementInstructionId = trade.swiftMessageId;
      }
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

  // Create more pending_approval instructions for authorization queue
  // First, create a batch specifically for authorization queue (pending_approval)
  logger.info('Creating pending_approval instructions for authorization queue...');
  for (let i = 0; i < 25; i++) {
    const client = faker.helpers.arrayElement(clients);
    const instrument = faker.helpers.arrayElement(instruments);
    const quantity = faker.number.int({ min: 100, max: 5000 });
    const price = instrument.currentPrice || faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });

    const instruction = new Instruction({
      instructionId: `INSTR-PENDING-${Date.now()}-${i}`,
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
      status: 'pending_approval',
      createdBy: 'MAKER-001',
      makerComments: 'Auto-generated instruction for authorization queue',
      submittedBy: 'MAKER-001',
      history: [{
        status: 'draft',
        timestamp: faker.date.recent({ days: 15 }),
        userId: 'MAKER-001',
        notes: 'Instruction created',
      }, {
        status: 'pending_approval',
        timestamp: faker.date.recent({ days: 10 }),
        userId: 'MAKER-001',
        notes: 'Submitted for approval',
      }],
    });

    await instruction.save();
  }

  // Then create a mix of approved and rejected instructions
  const statuses = ['approved', 'rejected'];
  const statusWeights = [0.7, 0.3]; // 70% approved, 30% rejected

  for (let i = 0; i < 20; i++) {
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

    if (status === 'pending_approval') {
      instruction.history.push({
        status: 'pending_approval',
        timestamp: faker.date.recent({ days: 10 }),
        userId: 'MAKER-001',
        notes: 'Submitted for approval',
      });
      instruction.submittedBy = 'MAKER-001';
    }

    if (status === 'approved') {
      instruction.history.push({
        status: 'pending_approval',
        timestamp: faker.date.recent({ days: 10 }),
        userId: 'MAKER-001',
        notes: 'Submitted for approval',
      });
      instruction.history.push({
        status: 'approved',
        timestamp: faker.date.recent({ days: 7 }),
        userId: 'CHECKER-001',
        notes: 'Approved by checker',
      });
      instruction.submittedBy = 'MAKER-001';
      instruction.approvedBy = 'CHECKER-001';
    }

    if (status === 'rejected') {
      instruction.history.push({
        status: 'pending_approval',
        timestamp: faker.date.recent({ days: 10 }),
        userId: 'MAKER-001',
        notes: 'Submitted for approval',
      });
      instruction.history.push({
        status: 'rejected',
        timestamp: faker.date.recent({ days: 5 }),
        userId: 'CHECKER-001',
        notes: 'Rejected - limit exceeded',
      });
      instruction.submittedBy = 'MAKER-001';
      instruction.rejectionReason = 'Limit exceeded or insufficient funds';
      instruction.checkerComments = 'Rejected due to limit exceeded';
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
      status: faker.helpers.arrayElement(['open', 'resolved', 'escalated']),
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

const seedCounterparties = async () => {
  logger.info('Seeding counterparties...');
  
  const counterparties = [
    { counterpartyId: '1002301', name: 'Meristem Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002302', name: 'Stanbic IBTC Stockbrokers Ltd', type: 'stockbroker' },
    { counterpartyId: '1002303', name: 'CardinalStone Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002304', name: 'Chapel Hill Denham Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002305', name: 'FBNQuest Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002306', name: 'CSL Stockbrokers Ltd (FCMB Group)', type: 'stockbroker' },
    { counterpartyId: '1002307', name: 'ARM Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002308', name: 'Vetiva Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002309', name: 'United Capital Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002310', name: 'Greenwich Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002311', name: 'Access Bank PLC – Treasury & Markets', type: 'bank' },
    { counterpartyId: '1002312', name: 'Standard Chartered Bank Nigeria – Markets', type: 'bank' },
    { counterpartyId: '1002313', name: 'Citibank Nigeria – Markets Desk', type: 'bank' },
    { counterpartyId: '1002314', name: 'Zenith Bank PLC – Dealing Desk', type: 'bank' },
    { counterpartyId: '1002315', name: 'Coronation Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002316', name: 'Apel Asset Ltd (Apel Securities)', type: 'asset_manager' },
    { counterpartyId: '1002317', name: 'Cowboy Securities', type: 'stockbroker' },
    { counterpartyId: '1002318', name: 'Kapital Care Trust & Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002319', name: 'Imperial Asset Management Ltd', type: 'asset_manager' },
    { counterpartyId: '1002320', name: 'Futureview Securities Ltd', type: 'stockbroker' },
    { counterpartyId: '1002321', name: 'Anchoria Investment & Securities', type: 'stockbroker' },
    { counterpartyId: '1002322', name: 'Kairos Capital Ltd', type: 'asset_manager' },
    { counterpartyId: '1002323', name: 'Planet Capital Ltd', type: 'asset_manager' },
    { counterpartyId: '1002324', name: 'APT Securities', type: 'stockbroker' },
    { counterpartyId: '1002325', name: 'PAC Securities', type: 'stockbroker' },
    { counterpartyId: '1002326', name: 'Kunoch Securities', type: 'stockbroker' },
    { counterpartyId: '1002327', name: 'EFG Hermes Nigeria', type: 'stockbroker' },
    { counterpartyId: '1002328', name: 'Cowry Asset Management', type: 'asset_manager' },
    { counterpartyId: '1002329', name: 'Lolaide Securities', type: 'stockbroker' },
    { counterpartyId: '1002330', name: 'Morgan Capital', type: 'asset_manager' },
    { counterpartyId: '1002331', name: 'Citigroup Global Markets', type: 'international_bank' },
    { counterpartyId: '1002332', name: 'J.P. Morgan Securities', type: 'international_bank' },
    { counterpartyId: '1002333', name: 'Goldman Sachs International', type: 'international_bank' },
    { counterpartyId: '1002334', name: 'UBS AG', type: 'international_bank' },
    { counterpartyId: '1002335', name: 'HSBC Securities', type: 'international_bank' },
    { counterpartyId: '1002336', name: 'BNP Paribas Securities', type: 'international_bank' },
    { counterpartyId: '1002337', name: 'Bank of New York Mellon', type: 'settlement_institution' },
    { counterpartyId: '1002338', name: 'Euroclear Bank', type: 'settlement_institution' },
    { counterpartyId: '1002339', name: 'Clearstream', type: 'settlement_institution' },
    { counterpartyId: '1002340', name: 'State Street Global Markets', type: 'settlement_institution' },
  ];
  
  for (const cp of counterparties) {
    await Counterparty.findOneAndUpdate(
      { counterpartyId: cp.counterpartyId },
      { ...cp, updatedAt: new Date() },
      { upsert: true, new: true }
    );
  }
  
  logger.info(`Seeded ${counterparties.length} counterparties`);
};

const seedSettlementInstructions = async () => {
  logger.info('Seeding settlement instructions...');
  
  // Get validated, matched, and settled trades
  let trades = await Trade.find({ 
    status: { $in: ['validated', 'matched', 'settled'] },
  }).limit(25);
  
  // If we don't have enough validated trades, create some settlement instructions from any trades
  if (trades.length < 10) {
    const allTrades = await Trade.find({}).limit(30);
    // Use all trades and mark them as if they were validated
    trades = allTrades.slice(0, 25);
    logger.info(`Using ${trades.length} trades for settlement instructions (some may not be validated)`);
  }
  
  if (trades.length === 0) {
    logger.warn('No trades found, skipping settlement instruction seeding');
    return;
  }
  
  logger.info(`Creating ${trades.length} settlement instructions (70% pending, 30% matched)`);
  
  const instruments = await Instrument.find({ isActive: true });
  const accounts = await Account.find({ accountType: 'securities' });
  const counterparties = await Counterparty.find({ status: 'active' });
  
  for (let i = 0; i < trades.length; i++) {
    const trade = trades[i];
    const instrument = instruments.find(inst => inst.isin === trade.isin) || instruments[0];
    const account = accounts.find(acc => acc.accountId === trade.accountId) || accounts[0];
    const counterparty = counterparties.find(cp => cp.counterpartyId === trade.counterpartyId) || counterparties[0];
    
    if (!instrument || !account) continue;
    
    const isDomestic = trade.settlementLocation === 'domestic' || !trade.settlementLocation;
    const instructionType = isDomestic ? 'CSCS' : 'SWIFT';
    
    const tradeDate = new Date(trade.tradeDate);
    const settlementDate = new Date(trade.settlementDate);
    const daysDiff = Math.floor((settlementDate - tradeDate) / (1000 * 60 * 60 * 24));
    const settlementCycle = `T+${daysDiff}`;
    
    const isBuy = trade.tradeType === 'buy';
    const receivingCustodian = isBuy ? 'FSDH Merchant Bank' : (counterparty?.name || 'Counterparty Custodian');
    const deliveringCustodian = isBuy ? (counterparty?.name || 'Counterparty Custodian') : 'FSDH Merchant Bank';
    
    // Determine status based on trade status
    // Create more pending instructions (70% pending, 30% matched)
    let instructionStatus = 'pending';
    if (trade.status === 'matched' || trade.status === 'settled' || trade.status === 'closed') {
      instructionStatus = 'matched';
    } else {
      // For validated trades, randomly assign some as matched (simulating CSD matching)
      // 70% pending, 30% matched to have more pending instructions
      if (Math.random() > 0.7) { // 30% chance of being matched
        instructionStatus = 'matched';
      }
    }
    
    const instructionId = trade.settlementInstructionId || `SI-${Date.now()}-${i}`;
    
    const settlementInstruction = new SettlementInstruction({
      instructionId,
      tradeId: trade.tradeId,
      instructionType,
      
      tradeDate: trade.tradeDate,
      settlementDate: trade.settlementDate,
      settlementCycle,
      
      isin: trade.isin,
      instrumentCode: instrument.cscsCode || trade.isin,
      securityName: instrument.instrumentName || instrument.name || 'Unknown Security',
      assetType: (() => {
        const type = instrument.instrumentType || 'equity';
        // Map instrument types to SettlementInstruction enum values
        const typeMap = {
          'equity': 'Equity',
          'bond': 'Bond',
          'commodity': 'Commodity',
          'derivative': 'Derivative',
          'alternative': 'Equity', // Default alternative to Equity
        };
        return typeMap[type.toLowerCase()] || 'Equity';
      })(),
      quantity: trade.quantity,
      price: trade.price,
      grossConsideration: trade.totalValue,
      
      deliveringCustodian,
      deliveringCustodianCode: isBuy ? (counterparty?.cscsCode || 'CP001') : (account.cscsParticipantCode || 'FSDH001'),
      deliveringCscsAccount: isBuy ? (counterparty?.cscsCode || 'CP001') : (account.cscsAccountNumber || trade.accountId),
      deliveringClientAccount: isBuy ? 'CP-ACCOUNT' : trade.accountId,
      
      receivingCustodian: receivingCustodian || 'FSDH Merchant Bank',
      receivingCustodianCode: isBuy 
        ? (account.cscsParticipantCode || 'FSDH001') 
        : (counterparty?.cscsCode || trade.counterpartyId || 'CP001'),
      receivingCscsAccount: isBuy 
        ? (account.cscsAccountNumber || trade.accountId || 'ACC001') 
        : (counterparty?.cscsCode || trade.counterpartyId || 'CP001'),
      receivingClientAccount: isBuy 
        ? (trade.accountId || 'ACC001') 
        : (trade.counterpartyId || 'CP-ACCOUNT'),
      
      settlementAmount: trade.totalValue,
      currency: trade.settlementCurrency || 'NGN',
      cashSettlementBank: 'FSDH Merchant Bank',
      cashAccountNumber: account.flexcubeAccountId || account.accountId,
      
      settlementMethod: trade.settlementMode === 'DVP' ? 'DVP3' : (trade.settlementMode || 'DVP3'),
      
      cashSSI: {
        bankName: 'FSDH Merchant Bank',
        accountNumber: account.flexcubeAccountId || account.accountId,
        accountName: account.accountName,
        swiftCode: 'FSDHNGLA',
      },
      securitiesSSI: {
        cscsAccount: account.cscsAccountNumber || trade.accountId,
        participantCode: account.cscsParticipantCode || 'FSDH001',
        accountName: account.accountName,
      },
      
      tradeType: trade.tradeType,
      market: instrument.market || 'NGX',
      counterpartyParticipantId: counterparty?.cscsCode || trade.counterpartyId,
      purposeCode: 'NORMAL',
      fees: 0,
      taxes: 0,
      
      status: instructionStatus,
      cscsRef: trade.cscsRef,
      swiftMessageId: trade.swiftMessageId,
      matchedAt: instructionStatus === 'matched' ? new Date(trade.settlementDate) : undefined,
      
      authorizationHistory: [{
        action: 'sent',
        userId: 'system',
        userRole: 'system',
        timestamp: new Date(trade.tradeDate),
        comments: 'Settlement instruction sent to CSD automatically after trade validation',
      }],
    });
    
    if (instructionStatus === 'matched') {
      settlementInstruction.authorizationHistory.push({
        action: 'matched',
        userId: 'system',
        userRole: 'system',
        timestamp: new Date(trade.settlementDate),
        comments: 'Matched by CSD',
      });
    }
    
    await settlementInstruction.save();
  }
  
  logger.info(`Seeded ${trades.length} settlement instructions`);
};

const seedAccountClosureRequests = async () => {
  logger.info('Seeding account closure requests...');
  
  // Clear existing closure requests
  await AccountClosureRequest.deleteMany({});
  
  // Get some active clients
  const clients = await Client.find({ status: 'active' }).limit(5);
  if (clients.length === 0) {
    logger.warn('No active clients found, skipping account closure request seeding');
    return;
  }
  
  // Get some users who can request closures (makers/admins)
  const users = await User.find({ 
    role: { $in: ['maker', 'admin'] },
    isActive: true 
  }).limit(3);
  
  if (users.length === 0) {
    logger.warn('No maker/admin users found, skipping account closure request seeding');
    return;
  }
  
  const closureReasons = [
    'Client requested account closure due to business restructuring',
    'Account closure requested - client no longer requires custody services',
    'Client account closure - portfolio consolidation',
    'Account closure due to regulatory requirements',
    'Client requested closure - moving to another custodian',
  ];
  
  // Create 5 pending account closure requests
  for (let i = 0; i < Math.min(5, clients.length); i++) {
    const client = clients[i];
    const user = faker.helpers.arrayElement(users);
    const username = `${user.firstName} ${user.lastName}`;
    
    // Generate request ID
    const requestId = `ACR-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    const closureRequest = new AccountClosureRequest({
      requestId,
      clientId: client.clientId,
      clientName: client.clientName,
      requestedBy: user.userId,
      requestedByUsername: username,
      status: 'pending_approval',
      reason: faker.helpers.arrayElement(closureReasons),
      history: [{
        status: 'pending_approval',
        userId: user.userId,
        timestamp: new Date(Date.now() - i * 86400000), // Stagger creation dates
        notes: `Account closure requested by ${username}`,
      }],
      createdAt: new Date(Date.now() - i * 86400000),
    });
    
    await closureRequest.save();
    
    // Update client status to pending_closure
    client.status = 'pending_closure';
    await client.save();
  }
  
  logger.info(`Seeded ${Math.min(5, clients.length)} account closure requests`);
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
      Holding.deleteMany({}),
      CashBalance.deleteMany({}),
      Account.deleteMany({}),
      SettlementInstruction.deleteMany({}),
      AccountClosureRequest.deleteMany({}),
    ]);
    await Promise.all([
      User.deleteMany({}),
      Client.deleteMany({}),
      Instrument.deleteMany({}),
      Counterparty.deleteMany({}),
    ]);
    
    await seedUsers();
    await seedClients();
    await seedCounterparties(); // Must be before Trades
    await seedAccounts();
    await seedInstruments(); // Must be before Holdings
    await seedHoldings();
    await seedCashBalances();
    await seedTrades();
    await seedInstructions();
    await seedCorporateActions();
    await seedExceptions();
    await seedReconciliations();
    await seedBilling();
    await seedCollateral();
    await seedSettlementInstructions();
    await seedAccountClosureRequests();
    
    logger.info('Database seeding completed successfully!');
    
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};

seed();

