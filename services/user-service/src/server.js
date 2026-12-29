require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.status(200).json({ service: 'user-service', status: 'UP' }));
app.use('/api/users', (req, res, next) => {
  if (req.path === '/me') {
    if (!req.headers['x-user-id']) return res.status(401).json({ message: 'Authentication required' });
    req.userId = req.headers['x-user-id'];
  }
  next();
}, userRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error('[user-service] Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`[user-service] Running on port ${PORT}`));
}).catch((err) => {
  console.error('[user-service] Startup failed:', err);
  process.exit(1);
});
