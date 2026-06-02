import mongoose from "mongoose";
import config from "./env.js";
import logger from "./logger.js";

mongoose.set("strictQuery", true);

export async function connectDB() {
  try {
    await mongoose.connect(config.mongo.uri, {
      serverSelectionTimeoutMS: 10_000,
      autoIndex: !config.isProd,
    });
    logger.info({ db: mongoose.connection.name }, "[mongo] connected");
  } catch (err) {
    logger.fatal({ err }, "[mongo] connection failed");
    process.exit(1);
  }

  mongoose.connection.on("disconnected", () => logger.warn("[mongo] disconnected"));
  mongoose.connection.on("reconnected", () => logger.info("[mongo] reconnected"));
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
