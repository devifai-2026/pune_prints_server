import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import logger from "../config/logger.js";
import { setIO, emitAdminPresence } from "./emitters.js";

/**
 * Mount Socket.IO on the existing HTTP server, define namespaces, gate access
 * via JWT, and track admin presence.
 */
export function initSockets(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: config.cors.origins, credentials: true },
    serveClient: false,
  });
  setIO(io);

  // ── /templates ────────────────────────────────────────────────────────
  // Anyone (including anonymous customers) can listen for new templates.
  io.of("/templates").on("connection", (socket) => {
    logger.debug({ id: socket.id }, "[ws] /templates connected");
  });

  // ── /catalog ──────────────────────────────────────────────────────────
  // Public stream of product/category/setting changes for live admin + store.
  io.of("/catalog").on("connection", (socket) => {
    logger.debug({ id: socket.id }, "[ws] /catalog connected");
  });

  // ── /orders ───────────────────────────────────────────────────────────
  // Auth required; admins join the `admins` room, customers join their own.
  const ordersNs = io.of("/orders");
  ordersNs.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("missing token"));
      const payload = jwt.verify(token, config.jwt.accessSecret);
      socket.data.userId = payload.sub;
      socket.data.role = payload.role;
      next();
    } catch (err) {
      next(new Error("invalid token"));
    }
  });

  let adminCount = 0;
  ordersNs.on("connection", (socket) => {
    const { userId, role } = socket.data;
    socket.join(`user:${userId}`);
    if (role === "admin") {
      socket.join("admins");
      adminCount += 1;
      emitAdminPresence(adminCount);
    }
    logger.debug({ id: socket.id, role }, "[ws] /orders connected");

    socket.on("disconnect", () => {
      if (role === "admin") {
        adminCount = Math.max(0, adminCount - 1);
        emitAdminPresence(adminCount);
      }
    });
  });

  return io;
}
