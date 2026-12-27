import mongoose from "mongoose";
import { db_name } from "../constants.js";

let cachedConnectionPromise = null;

const connectDb = async () => {
    try {
        if (mongoose.connection.readyState === 1) {
            return mongoose.connection;
        }

        if (mongoose.connection.readyState === 2 && cachedConnectionPromise) {
            console.log("⏳ Database connection is in progress, awaiting existing promise...");
            return await cachedConnectionPromise;
        }

        let mongoUri = (process.env.MONGO_URI || process.env.MONGODB_URI || "").trim();

        if (!mongoUri) {
            throw new Error("Database URI string is missing from environment variables.");
        }

        console.log(`📡 Initializing secure connection instance...`);

        // Pass dbName via options instead of appending to the URI string,
        // which can corrupt query parameters (e.g. authSource=admin/fullstack)
        cachedConnectionPromise = mongoose.connect(mongoUri, {
            dbName: db_name,
            bufferCommands: false,
            serverSelectionTimeoutMS: 10000,
        });

        const connectionInstance = await cachedConnectionPromise;
        
        console.log(`🚀 MongoDB Connected !! Host: ${connectionInstance.connection.host}`);
        return connectionInstance;
        
    } catch (error) {
        console.error("❌ MongoDB connection FAILED: ", error);
        cachedConnectionPromise = null; 
        throw error; 
    }
}

export default connectDb;