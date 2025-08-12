import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

if(!process.env.MONGODB_URI) {
    throw new Error('Please provide the MONGODB_URI environment variable');
}

const connectDB = async () => {
    console.log('Connecting to MongoDB...');
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('MongoDB connected successfully');
    }
    catch(error) {
        console.log('MONGODB connection failed:', error.message);
        process.exit(1)
    }
}

export default connectDB