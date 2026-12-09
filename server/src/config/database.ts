
import { MongoClient } from "mongodb";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured.");
}

export const mongoClient = new MongoClient(databaseUrl);

export const mongoDb = mongoClient.db();

export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoClient.connect();
    await mongoDb.command({ ping: 1 });

    console.log("IssueFlow database connected successfully.");
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};
