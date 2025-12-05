require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('../../shared/config/database');
const logger = require('../../shared/config/logger');
const reportRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.REPORTING_SERVICE_PORT || 3004;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'reporting-service', timestamp: new Date() });
});

// Routes
app.use('/api/reports', reportRoutes);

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
      logger.info(`Reporting Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start Reporting Service:', error);
    process.exit(1);
  }
};

start();

module.exports = app;

