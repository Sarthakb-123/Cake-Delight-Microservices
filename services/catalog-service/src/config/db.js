const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/catalog_db';
  try {
    await mongoose.connect(uri);
    console.log(`[catalog-service] Connected to MongoDB at ${uri}`);
  } catch (err) {
    console.error('[catalog-service] MongoDB connection error:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
