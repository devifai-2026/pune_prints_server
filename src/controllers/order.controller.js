import asyncHandler from "../utils/asyncHandler.js";
import { ok, created, paginated } from "../utils/respond.js";
import * as service from "../services/order.service.js";

export const checkout = asyncHandler(async (req, res) => {
  const order = await service.checkout(req.user.id, req.body);
  return created(res, order.toJSON());
});

// Public order-status lookup by order number.
export const publicStatus = asyncHandler(async (req, res) => {
  const data = await service.publicStatus(req.params.orderNumber);
  return ok(res, data);
});

export const myOrders = asyncHandler(async (req, res) => {
  const { items, total } = await service.listForUser(req.user.id, req.query);
  return paginated(res, items.map((o) => o.toJSON()), {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const myOrderDetail = asyncHandler(async (req, res) => {
  const order = await service.detailForUser(req.user.id, req.params.id);
  return ok(res, order.toJSON());
});

// --- admin
export const adminList = asyncHandler(async (req, res) => {
  const { items, total } = await service.listAll(req.query);
  return paginated(res, items.map((o) => o.toJSON()), {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const adminSetStatus = asyncHandler(async (req, res) => {
  const order = await service.setStatus(req.params.id, req.body.status, req.body.note, req.user.id);
  return ok(res, order.toJSON());
});
