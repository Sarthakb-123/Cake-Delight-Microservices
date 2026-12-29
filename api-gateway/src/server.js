require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { verifyJwt, protectRatings } = require('./auth');

const app = express();
const PORT = process.env.PORT || 5000;

const CATALOG_SERVICE_URL = process.env.CATALOG_SERVICE_URL || 'http://localhost:5001';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:5002';
const RATING_SERVICE_URL = process.env.RATING_SERVICE_URL || 'http://localhost:5003';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5004';
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:5005';

app.use(cors());
app.use(morgan('dev'));
app.use((req, res, next) => {
  // Client-controlled identity headers are never trusted.
  delete req.headers['x-user-id'];
  next();
});

app.get('/health', (req, res) => res.status(200).json({ service: 'api-gateway', status: 'UP' }));

app.use('/api/users', (req, res, next) => {
  if (req.path === '/me') return verifyJwt(req, res, next);
  return next();
}, createProxyMiddleware({ target: USER_SERVICE_URL, changeOrigin: true }));

app.use('/api/cakes', createProxyMiddleware({ target: CATALOG_SERVICE_URL, changeOrigin: true }));
app.use('/api/basket', verifyJwt, createProxyMiddleware({ target: ORDER_SERVICE_URL, changeOrigin: true }));
app.use('/api/orders', verifyJwt, createProxyMiddleware({ target: ORDER_SERVICE_URL, changeOrigin: true }));
app.use('/api/ratings', protectRatings, createProxyMiddleware({ target: RATING_SERVICE_URL, changeOrigin: true }));
app.use('/api/notifications', verifyJwt, createProxyMiddleware({ target: NOTIFICATION_SERVICE_URL, changeOrigin: true }));

app.use((req, res) => res.status(404).json({ message: 'Route not found on API Gateway' }));

app.listen(PORT, () => {
  console.log(`[api-gateway] Running on port ${PORT}`);
  console.log(`[api-gateway] -> user:         ${USER_SERVICE_URL}`);
  console.log(`[api-gateway] -> catalog:      ${CATALOG_SERVICE_URL}`);
  console.log(`[api-gateway] -> order/basket: ${ORDER_SERVICE_URL}`);
  console.log(`[api-gateway] -> rating:       ${RATING_SERVICE_URL}`);
  console.log(`[api-gateway] -> notification: ${NOTIFICATION_SERVICE_URL}`);
});
