require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const ratingRoutes = require('./routes/ratingRoutes');

const app = express();
const PORT = process.env.PORT || 5003;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.status(200).json({ service: 'rating-service', status: 'UP' });
});

app.use('/api/ratings', (req, res, next) => {
  if (req.method !== 'GET') {
    req.userId = req.headers['x-user-id'];
    if (!req.userId) return res.status(401).json({ message: 'Authenticated user required' });
  }
  next();
}, ratingRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('[rating-service] Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[rating-service] Running on port ${PORT}`);
  });
});
