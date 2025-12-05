// Load environment variables
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
} else {
  require('dotenv').config();
}

const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

// Simple logger for production
const logger = {
  info: (...args) => console.log('[INFO]', ...args),
  error: (...args) => console.error('[ERROR]', ...args),
  warn: (...args) => console.warn('[WARN]', ...args),
};

// Try to use shared logger if available
try {
  const sharedLogger = require('../../shared/config/logger');
  Object.assign(logger, sharedLogger);
} catch (e) {
  // Use console logger if shared not available
}

const app = express();
const PORT = process.env.PORT || process.env.GATEWAY_PORT || 3000;

// Middleware - CORS only, NO body parsing for API routes
// Body parsing will be handled by target services
app.use(cors());

// Service URLs
const services = {
  trade: `http://localhost:${process.env.TRADE_SERVICE_PORT || 3001}`,
  reconciliation: `http://localhost:${process.env.RECONCILIATION_SERVICE_PORT || 3002}`,
  client: `http://localhost:${process.env.CLIENT_SERVICE_PORT || 3003}`,
  reporting: `http://localhost:${process.env.REPORTING_SERVICE_PORT || 3004}`,
  admin: `http://localhost:${process.env.ADMIN_SERVICE_PORT || 3005}`,
  collateral: `http://localhost:${process.env.COLLATERAL_SERVICE_PORT || 3006}`,
};

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'api-gateway', 
    timestamp: new Date(),
    services: Object.keys(services),
  });
});

// Route proxies - let http-proxy-middleware handle body forwarding automatically
const createProxy = (target) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    timeout: 30000,
    proxyTimeout: 30000,
    logLevel: 'warn',
    onProxyReq: (proxyReq, req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        logger.info(`Proxying ${req.method} ${req.path} to ${target}${req.path}`);
      }
    },
    onError: (err, req, res) => {
      logger.error('Proxy error:', err.message);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Service unavailable', details: err.message });
      }
    },
  });
};

// Route proxies
app.use('/api/trades', createProxy(services.trade));
app.use('/api/instruments', createProxy(services.trade));
app.use('/api/corporate-actions', createProxy(services.trade));
app.use('/api/income', createProxy(services.trade));
app.use('/api/counterparties', createProxy(services.trade));
app.use('/api/instructions', createProxy(services.trade));
app.use('/api/settlement-instructions', createProxy(services.trade));
app.use('/api/authorizations', createProxy(services.trade));

app.use('/api/reconciliations', createProxy(services.reconciliation));
app.use('/api/exceptions', createProxy(services.reconciliation));

app.use('/api/clients', createProxy(services.client));
app.use('/api/billing', createProxy(services.client));

app.use('/api/reports', createProxy(services.reporting));

app.use('/api/auth', createProxy(services.admin));
app.use('/api/users', createProxy(services.admin));
app.use('/api/audit', createProxy(services.admin));

app.use('/api/collateral', createProxy(services.collateral));

// Start server
app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
  logger.info('Proxying to services:', services);
});

module.exports = app;
