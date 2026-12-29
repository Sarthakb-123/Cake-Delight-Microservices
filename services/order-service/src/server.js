require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { connectRabbitMQ } = require('./messaging/rabbitmq');
const basketRoutes = require('./routes/basketRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'order-service', status: 'UP' });
});

app.use('/api/basket', (req, res, next) => {
  req.userId = req.headers['x-user-id'];
  if (!req.userId) return res.status(401).json({ message: 'Authenticated user required' });
  next();
}, basketRoutes);
app.use('/api/orders', (req, res, next) => {
  req.userId = req.headers['x-user-id'];
  if (!req.userId) return res.status(401).json({ message: 'Authenticated user required' });
  next();
}, orderRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('[order-service] Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

async function start() {
  await connectDB();
  await connectRabbitMQ();
  app.listen(PORT, () => {
    console.log(`[order-service] Running on port ${PORT}`);
  });
}

start();
