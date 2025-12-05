require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('../../shared/config/database');
const logger = require('../../shared/config/logger');
const tradeRoutes = require('./routes/trades');
const instructionRoutes = require('./routes/instructions');
const instrumentRoutes = require('./routes/instruments');
const corporateActionRoutes = require('./routes/corporateActions');
const incomeRoutes = require('./routes/income');
const counterpartyRoutes = require('./routes/counterparties');
const settlementInstructionRoutes = require('./routes/settlementInstructions');
const authorizationRoutes = require('./routes/authorizations');

const app = express();
const PORT = process.env.TRADE_SERVICE_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'trade-service', timestamp: new Date() });
});

// Routes
app.use('/api/trades', tradeRoutes);
app.use('/api/instructions', instructionRoutes);
app.use('/api/instruments', instrumentRoutes);
app.use('/api/corporate-actions', corporateActionRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/counterparties', counterpartyRoutes);
app.use('/api/settlement-instructions', settlementInstructionRoutes);
app.use('/api/authorizations', authorizationRoutes);

// Error handling
app.use((err, req, res, next) => {
  logger.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// Start server
const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      logger.info(`Trade Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start Trade Service:', error);
    process.exit(1);
  }
};

start();

module.exports = app;

