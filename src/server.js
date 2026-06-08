import http from "node:http";
import app from "./app.js";
import config from "./config/env.js";
import logger from "./config/logger.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { initSockets } from "./sockets/index.js";

async function start() {
  try {
    await connectDB();
  } catch (err) {
    logger.fatal({ err }, "[mongo] connection failed at boot");
    process.exit(1);
  }

  const server = http.createServer(app);
  initSockets(server);

  server.listen(config.port, () => {
    logger.info({ port: config.port, env: config.env }, "[http] listening");
  });

  // ── Graceful shutdown ────────────────────────────────────────────────
  // Close the HTTP server, then Mongo. SIGTERM (k8s/docker), SIGINT (Ctrl+C).
  const shutdown = async (signal) => {
    logger.info({ signal }, "[http] shutdown initiated");
    server.close(async () => {
      await disconnectDB();
      logger.info("[http] closed cleanly");
      process.exit(0);
    });
    // Force-exit after 10s if anything stalls.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Don't let unhandled rejections silently crash later — surface them now.
  process.on("unhandledRejection", (err) => {
    logger.error({ err }, "[node] unhandledRejection");
  });
  process.on("uncaughtException", (err) => {
    logger.fatal({ err }, "[node] uncaughtException");
    process.exit(1);
  });
}

start();
