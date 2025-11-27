require('dotenv').config({ path: '../../.env' });
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const logger = require('../../shared/config/logger');

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

// Proxy middleware
const proxyOptions = {
  changeOrigin: true,
  onProxyReq: (proxyReq, req, res) => {
    logger.info(`Proxying ${req.method} ${req.path} to ${proxyReq.path}`);
  },
  onError: (err, req, res) => {
    logger.error('Proxy error:', err);
    res.status(500).json({ error: 'Service unavailable' });
  },
};

// Route proxies
app.use('/api/trades', createProxyMiddleware({ target: services.trade, ...proxyOptions }));
app.use('/api/instruments', createProxyMiddleware({ target: services.trade, ...proxyOptions }));
app.use('/api/corporate-actions', createProxyMiddleware({ target: services.trade, ...proxyOptions }));
app.use('/api/income', createProxyMiddleware({ target: services.trade, ...proxyOptions }));

app.use('/api/reconciliations', createProxyMiddleware({ target: services.reconciliation, ...proxyOptions }));
app.use('/api/exceptions', createProxyMiddleware({ target: services.reconciliation, ...proxyOptions }));

app.use('/api/clients', createProxyMiddleware({ target: services.client, ...proxyOptions }));
app.use('/api/billing', createProxyMiddleware({ target: services.client, ...proxyOptions }));

app.use('/api/reports', createProxyMiddleware({ target: services.reporting, ...proxyOptions }));

app.use('/api/auth', createProxyMiddleware({ target: services.admin, ...proxyOptions }));
app.use('/api/users', createProxyMiddleware({ target: services.admin, ...proxyOptions }));
app.use('/api/audit', createProxyMiddleware({ target: services.admin, ...proxyOptions }));

app.use('/api/collateral', createProxyMiddleware({ target: services.collateral, ...proxyOptions }));

// Start server
app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
  logger.info('Proxying to services:', services);
});

module.exports = app;

