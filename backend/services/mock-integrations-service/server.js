require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { faker } = require('@faker-js/faker');

const app = express();
const PORT = process.env.MOCK_INTEGRATIONS_PORT || 3007;

// Middleware
app.use(cors());
app.use(express.json());

// Helper to simulate delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================
// SWIFT Network API
// ============================================

// Send settlement instruction (MT54x)
app.post('/swift/settlement-instruction', async (req, res) => {
  await delay(800);
  
  const { tradeId, isin, settlementDate, quantity, currency, counterpartyDetails } = req.body;
  
  const messageId = `SWIFT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  
  res.json({
    success: true,
    messageId,
    mtType: 'MT541',
    status: 'sent',
    timestamp: new Date(),
    tradeId,
  });
});

// Get settlement confirmation status
app.get('/swift/confirmation/:messageId', async (req, res) => {
  await delay(500);
  
  const { messageId } = req.params;
  const confirmed = Math.random() > 0.15; // 85% success rate
  
  res.json({
    success: true,
    messageId,
    settlementStatus: confirmed ? 'Settled' : 'Failed',
    reasonCode: confirmed ? null : 'INSUFFICIENT_FUNDS',
    externalRefId: `EXT-${Date.now()}`,
    timestamp: new Date(),
  });
});

// Market data fetch
app.post('/swift/market-data', async (req, res) => {
  await delay(600);
  
  const { isinList, date } = req.body;
  
  const marketData = (isinList || []).map(isin => ({
    isin,
    latestPrice: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
    sourceTimestamp: new Date(),
  }));
  
  res.json({
    success: true,
    marketData,
    timestamp: new Date(),
  });
});

// ============================================
// CSCS (Central Securities Clearing System) API
// ============================================

// Send settlement instruction
app.post('/cscs/settlement-instruction', async (req, res) => {
  await delay(500);
  
  const { tradeId, clientAccountNumber, isin, quantity, tradeDate, settlementDate } = req.body;
  
  const cscsRef = `CSCS-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  
  res.json({
    success: true,
    tradeId,
    cscsRef,
    settlementStatus: 'Pending',
    matchingStatus: 'Pending',
    timestamp: new Date(),
  });
});

// Get settlement status
app.get('/cscs/settlement-status/:tradeId', async (req, res) => {
  await delay(400);
  
  const { tradeId } = req.params;
  const settled = Math.random() > 0.2; // 80% success rate
  
  res.json({
    success: true,
    tradeId,
    cscsRef: `CSCS-${Date.now()}`,
    settlementStatus: settled ? 'Settled' : 'Failed',
    matchingStatus: settled ? 'Matched' : 'Unmatched',
    timestamp: new Date(),
  });
});

// Get positions
app.post('/cscs/positions', async (req, res) => {
  await delay(500);
  
  const { accountId, isinList } = req.body;
  
  const positions = (isinList || []).map(isin => ({
    isin,
    holdingQuantity: faker.number.int({ min: 1000, max: 1000000 }),
    latestPrice: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
    sourceTimestamp: new Date(),
  }));
  
  res.json({
    success: true,
    positions,
    timestamp: new Date(),
  });
});

// Get price
app.get('/cscs/price/:isin', async (req, res) => {
  await delay(300);
  
  const { isin } = req.params;
  
  res.json({
    success: true,
    isin,
    price: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
    sourceTimestamp: new Date(),
  });
});

// ============================================
// NGX/FMDQ (Nigerian Exchanges) API
// ============================================

// Trade confirmation query
app.post('/ngx/trade-confirmation', async (req, res) => {
  await delay(400);
  
  const { externalTradeRef, tradeDate } = req.body;
  
  res.json({
    success: true,
    externalTradeRef,
    quantity: faker.number.int({ min: 1000, max: 100000 }),
    executedPrice: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
    counterpartyId: faker.string.alphanumeric(8).toUpperCase(),
    timestamp: new Date(),
  });
});

// Get market prices
app.post('/ngx/prices', async (req, res) => {
  await delay(300);
  
  const { isinList, date } = req.body;
  
  const prices = (isinList || []).map(isin => ({
    isin,
    latestClosingPrice: faker.number.float({ min: 10, max: 1000, fractionDigits: 2 }),
    sourceTimestamp: new Date(),
  }));
  
  res.json({
    success: true,
    prices,
    timestamp: new Date(),
  });
});

// ============================================
// Flexcube (Core Banking System) API
// ============================================

// Process payment instruction (cash settlement)
app.post('/flexcube/payment-instruction', async (req, res) => {
  await delay(600);
  
  const { accountId, amount, currency, transactionType, tradeId } = req.body;
  
  const success = Math.random() > 0.1; // 90% success rate
  const currentBalance = faker.number.float({ min: 0, max: 10000000, fractionDigits: 2 });
  
  res.json({
    success,
    confirmationStatus: success ? 'Success' : 'Failed',
    flexcubeRef: `FC-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    newBalance: success ? (transactionType === 'Debit' 
      ? currentBalance - amount 
      : currentBalance + amount) : currentBalance,
    timestamp: new Date(),
  });
});

// Get account balance
app.get('/flexcube/balance/:accountId', async (req, res) => {
  await delay(400);
  
  const { accountId } = req.params;
  
  res.json({
    success: true,
    accountId,
    currentBalance: faker.number.float({ min: 0, max: 10000000, fractionDigits: 2 }),
    lastUpdatedTime: new Date(),
    currency: 'NGN',
  });
});

// ============================================
// General Ledger (GL) API
// ============================================

// Post GL entry
app.post('/gl/posting', async (req, res) => {
  await delay(500);
  
  const { tradeId, glCode, amount, currency, debitAccount, creditAccount } = req.body;
  
  const success = Math.random() > 0.05; // 95% success rate
  
  res.json({
    success,
    postingId: success ? `GL-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}` : null,
    status: success ? 'Success' : 'Failure',
    errorDetails: success ? null : 'GL account not found',
    timestamp: new Date(),
  });
});

// ============================================
// SMTP/Email System API
// ============================================

// Send email notification
app.post('/smtp/send', async (req, res) => {
  await delay(300);
  
  const { recipientList, subject, bodyContent, attachment } = req.body;
  
  const success = Math.random() > 0.05; // 95% success rate
  
  res.json({
    success,
    deliveryStatus: success ? 'Sent' : 'Failed',
    messageId: success ? `MSG-${Date.now()}` : null,
    timestamp: new Date(),
  });
});

// ============================================
// Health Check
// ============================================

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'mock-integrations-service',
    timestamp: new Date(),
    endpoints: [
      'POST /swift/settlement-instruction',
      'GET /swift/confirmation/:messageId',
      'POST /swift/market-data',
      'POST /cscs/settlement-instruction',
      'GET /cscs/settlement-status/:tradeId',
      'POST /cscs/positions',
      'GET /cscs/price/:isin',
      'POST /ngx/trade-confirmation',
      'POST /ngx/prices',
      'POST /flexcube/payment-instruction',
      'GET /flexcube/balance/:accountId',
      'POST /gl/posting',
      'POST /smtp/send',
    ],
  });
});

app.listen(PORT, () => {
  console.log(`Mock Integrations Service running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

