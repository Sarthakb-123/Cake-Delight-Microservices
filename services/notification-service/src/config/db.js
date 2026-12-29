const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/notification_db';
  try {
    await mongoose.connect(uri);
    console.log(`[notification-service] Connected to MongoDB at ${uri}`);
  } catch (err) {
    console.error('[notification-service] MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
