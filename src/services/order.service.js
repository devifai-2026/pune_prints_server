import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import ApiError from "../utils/ApiError.js";
import { emitOrder } from "../sockets/emitters.js";

const PROMO_TABLE = { PRINT30: 0.3, MKT50: 0.5, SAVE5: 0.05 };

/**
 * Public order-status lookup by order number (the PP-… code). Returns only
 * non-sensitive fields so it's safe to expose without auth.
 */
export async function publicStatus(orderNumber) {
  const o = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase() });
  if (!o) throw ApiError.notFound("No order found with that ID");
  return {
    orderNumber: o.orderNumber,
    status: o.status,
    placedAt: o.createdAt,
    itemCount: o.items.length,
    total: o.total,
    statusHistory: (o.statusHistory || []).map((e) => ({ status: e.status, at: e.at })),
  };
}

/**
 * Creates an order from the user's current cart, snapshotting prices so a
 * later price change can't retroactively alter the order. Clears the cart on
 * success. Atomic-ish — Mongo doesn't give us a true transaction without a
 * replica set, but the operations are idempotent in failure modes.
 */
export async function checkout(userId, { address, promoCode, deliveryFee = 0 }) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart || cart.items.length === 0) throw ApiError.badRequest("Cart is empty");

  const subtotal = cart.items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const pct = promoCode ? PROMO_TABLE[promoCode.toUpperCase()] ?? 0 : 0;
  const discount = Math.round(subtotal * pct);
  const total = subtotal + deliveryFee - discount;

  const order = await Order.create({
    user: userId,
    items: cart.items.map((i) => ({
      product: i.product,
      productName: i.productName,
      variant: i.variant,
      unitPrice: i.unitPrice,
      qty: i.qty,
      designSnapshot: i.designSnapshot,
    })),
    subtotal,
    deliveryFee,
    discount,
    total,
    promoCode: pct ? promoCode.toUpperCase() : undefined,
    address,
    status: "pending",
    statusHistory: [{ status: "pending", at: new Date() }],
  });

  cart.items = [];
  await cart.save();

  emitOrder("order:created", { userId: String(userId), order: order.toJSON() });
  return order;
}

export async function listForUser(userId, { status, page, limit }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, total };
}

export async function detailForUser(userId, id) {
  const order = await Order.findOne({ _id: id, user: userId });
  if (!order) throw ApiError.notFound("Order not found");
  return order;
}

// --- admin
export async function listAll({ status, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("user", "name email"),
    Order.countDocuments(filter),
  ]);
  return { items, total };
}

export async function setStatus(orderId, status, note, adminUserId) {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound("Order not found");
  order.status = status;
  order.statusHistory.push({ status, note, by: adminUserId, at: new Date() });
  await order.save();
  emitOrder("order:status", { userId: String(order.user), order: order.toJSON() });
  return order;
}
