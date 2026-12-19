import mongoose from "mongoose";

// Reuse one connection across requests. On Vercel each warm serverless instance keeps
// module state, so this avoids reconnecting on every request and avoids handling
// requests before the database is ready.
const cached = globalThis.__mongoose || (globalThis.__mongoose = { conn: null, promise: null });

const connectDB = async () => {
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not set");
    }
    if (!cached.promise) {
        cached.promise = mongoose
            .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
            .then((conn) => {
                console.log(`MongoDB Connected: ${conn.connection.host}`);
                return conn;
            });
    }
    try {
        cached.conn = await cached.promise;
    } catch (error) {
        // Let the next request try again instead of crashing the whole process.
        cached.promise = null;
        cached.conn = null;
        console.error(`MongoDB connection error: ${error.message}`);
        throw error;
    }
    return cached.conn;
}

export default connectDB;
