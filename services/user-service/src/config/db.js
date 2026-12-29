const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/user_db';
  await mongoose.connect(uri);
  console.log(`[user-service] MongoDB connected: ${uri}`);
}

module.exports = connectDB;
