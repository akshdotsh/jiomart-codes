import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectMongoDB = async () => {
    try {
        if (!process.env.MONGODB_URL) {
            throw new Error("MONGODB_URL environment variable is not defined");
        }
        
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("✅ MongoDB Connected Successfully");

        mongoose.connection.on('error', (err) => {
            console.error("❌ MongoDB connection error:", err);
        });
        
        mongoose.connection.on('disconnected', () => {
            console.log("⚠️ MongoDB disconnected");
        });
        
        return true;
    } catch (error) {
        console.error("❌ Error connecting to MongoDB:", error.message);
        return false;
    }
};

export default connectMongoDB;