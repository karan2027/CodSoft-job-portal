import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    mongoose.set('bufferCommands', false);
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jobboard');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\n======================================================================`);
    console.error(`MONGODB CONNECTION WARNING: Failed to connect to MongoDB: ${error.message}`);
    console.error(`Please verify MongoDB is running locally on mongodb://127.0.0.1:27017`);
    console.error(`Or configure MONGODB_URI in your backend/.env file.`);
    console.error(`======================================================================\n`);
  }
};

export default connectDB;
