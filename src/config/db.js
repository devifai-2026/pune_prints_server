import mongoose from "mongoose";
import config from "./env.js";
import logger from "./logger.js";

mongoose.set("strictQuery", true);

// Cache the connection promise across invocations. On serverless (Vercel) the
// module is reused between warm calls, so we must NOT open a new connection
// each time — we reuse the in-flight/established one. On a long-running server
// this simply resolves once at boot.
let connPromise = null;

export async function connectDB() {
  // Already connected → reuse.
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  // Connection in flight → await the same promise (prevents connection storms
  // when many requests hit a cold lambda at once).
  if (connPromise) return connPromise;

  connPromise = mongoose
    .connect(config.mongo.uri, {
      serverSelectionTimeoutMS: 10_000,
      autoIndex: !config.isProd,
    })
    .then((m) => {
      logger.info({ db: mongoose.connection.name }, "[mongo] connected");
      return m.connection;
    })
    .catch((err) => {
      // Reset so the next request can retry instead of being stuck on a
      // rejected promise. Throw (don't process.exit) so serverless reports a
      // clean 500 rather than crashing the whole function.
      connPromise = null;
      logger.error({ err }, "[mongo] connection failed");
      throw err;
    });

  mongoose.connection.on("disconnected", () => { connPromise = null; logger.warn("[mongo] disconnected"); });
  mongoose.connection.on("reconnected", () => logger.info("[mongo] reconnected"));

  return connPromise;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
