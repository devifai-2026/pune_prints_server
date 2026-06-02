// Thin module-level holder so services can emit without depending on the
// Socket.IO instance directly (which would create circular imports).
//
// Bootstrap calls `setIO(io)` once after construction; everything else uses
// the typed `emitTemplate`/`emitOrder`/etc helpers below.

let io = null;
const TEMPLATES_NS = "/templates";
const ORDERS_NS = "/orders";

export function setIO(instance) {
  io = instance;
}

export function emitTemplate(event, payload) {
  if (!io) return;
  io.of(TEMPLATES_NS).emit(event, payload);
}

/**
 * Order events fan out to two audiences:
 *   1. the customer who owns the order (room `user:<id>`)
 *   2. every admin (room `admins`)
 */
export function emitOrder(event, { userId, order }) {
  if (!io) return;
  const ns = io.of(ORDERS_NS);
  if (userId) ns.to(`user:${userId}`).emit(event, order);
  ns.to("admins").emit(event, order);
}

export function emitAdminPresence(count) {
  if (!io) return;
  io.of(ORDERS_NS).to("admins").emit("admin:presence", { count });
}
