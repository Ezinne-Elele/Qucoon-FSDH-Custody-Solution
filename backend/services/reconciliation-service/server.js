require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('../../shared/config/database');
const logger = require('../../shared/config/logger');
const reconciliationRoutes = require('./routes/reconciliations');
const exceptionRoutes = require('./routes/exceptions');

const app = express();
const PORT = process.env.RECONCILIATION_SERVICE_PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'reconciliation-service', timestamp: new Date() });
});

// Routes
app.use('/api/reconciliations', reconciliationRoutes);
app.use('/api/exceptions', exceptionRoutes);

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
      logger.info(`Reconciliation Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start Reconciliation Service:', error);
    process.exit(1);
  }
};

start();

module.exports = app;

