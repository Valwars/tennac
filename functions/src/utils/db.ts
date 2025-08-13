import mongoose from "mongoose";


let isConnected = false; // Variable pour suivre l'état de la connexion

/**
 * Initialise et réutilise la connexion MongoDB.
 */
export const connectToDatabase = async (): Promise<void> => {
    if (isConnected) {
        console.log("🔄 MongoDB connection already established.");
        return;
    }

    const MONGO_URI = process.env.MONGO_URI || "";

    try {
        const connection = await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        } as mongoose.ConnectOptions);

        isConnected = true;
        console.log("✅ MongoDB connected successfully.");
    } catch (error) {
        console.error("❌ MongoDB connection failed:", (error as Error).message);
        throw new Error("Database connection error");
    }
};

/**
 * Ferme la connexion MongoDB proprement (utile lors de l'arrêt du serveur).
 */
export const closeDatabaseConnection = async (): Promise<void> => {
    if (!isConnected) return;

    try {
        await mongoose.connection.close();
        isConnected = false;
        console.log("🚪 MongoDB connection closed.");
    } catch (error) {
        console.error("❌ Error closing MongoDB connection:", (error as Error).message);
    }
};