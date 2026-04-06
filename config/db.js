import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGO_DB_URI;
    if (!mongoUri) {
      throw new Error(
        "Missing MongoDB connection string. Set MONGO_URI (or MONGO_DB_URI) in .env."
      );
    }
    await mongoose.connect(mongoUri);
    console.log("MongoDB Connected");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

export default connectDB;;
