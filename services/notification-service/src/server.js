require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const consumeOrderCompleted = require('./messaging/consumeOrderCompleted');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 5004;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'notification-service', status: 'UP' });
});

app.use('/api/notifications', (req, res, next) => {
  req.userId = req.headers['x-user-id'];
  if (!req.userId) return res.status(401).json({ message: 'Authenticated user required' });
  next();
}, notificationRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('[notification-service] Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

async function start() {
  await connectDB();
  await consumeOrderCompleted();
  app.listen(PORT, () => {
    console.log(`[notification-service] Running on port ${PORT}`);
  });
}

start();
