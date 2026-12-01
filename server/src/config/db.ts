import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGO_URI, {
      dbName: env.DB_NAME,
    });
    console.log("\n");
    console.log(
      `\x1b[32mMongoDB connected to database:\x1b[0m \x1b[36m${mongoose.connection.name}\x1b[0m`
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};