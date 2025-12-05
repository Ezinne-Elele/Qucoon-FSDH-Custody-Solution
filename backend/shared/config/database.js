const mongoose = require('mongoose');

let connection = null;

const connectDB = async () => {
  try {
    if (connection && mongoose.connection.readyState === 1) {
      return connection;
    }

    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/fsdh_custody';
    
    if (!mongoURI || mongoURI === 'mongodb://localhost:27017/fsdh_custody') {
      console.error('⚠️  MONGO_URI not set! Please configure MongoDB Atlas connection in .env file');
      console.error('   See SETUP_LOCAL.md for instructions');
      process.exit(1);
    }
    
    connection = await mongoose.connect(mongoURI);

    console.log(`MongoDB Connected: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  if (connection) {
    await mongoose.disconnect();
    connection = null;
  }
};

module.exports = { connectDB, disconnectDB };

