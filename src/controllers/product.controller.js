import asyncHandler from "../utils/asyncHandler.js";
import { ok, created, paginated } from "../utils/respond.js";
import * as service from "../services/product.service.js";

export const list = asyncHandler(async (req, res) => {
  const { items, total } = await service.list(req.query);
  return paginated(res, items.map((p) => p.toJSON()), {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const detail = asyncHandler(async (req, res) => {
  // Service returns a decorated plain object (global blocks + stock status).
  const p = await service.getBySlug(req.params.slug);
  return ok(res, p);
});

// Public: record a share and return the canonical product link.
export const share = asyncHandler(async (req, res) => {
  const result = await service.share(req.params.slug);
  return ok(res, result);
});

// --- admin
export const adminList = asyncHandler(async (req, res) => {
  // Service returns decorated plain objects already.
  const { items, total } = await service.adminList(req.query);
  return paginated(res, items, {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const create = asyncHandler(async (req, res) => {
  const p = await service.create(req.body);
  return created(res, p.toJSON());
});

export const update = asyncHandler(async (req, res) => {
  const p = await service.update(req.params.id, req.body);
  return ok(res, p.toJSON());
});

export const remove = asyncHandler(async (req, res) => {
  const r = await service.remove(req.params.id);
  return ok(res, r);
});

export const adjustStock = asyncHandler(async (req, res) => {
  const p = await service.adjustStock(req.params.id, req.body);
  return ok(res, p);
});

export const lowStock = asyncHandler(async (_req, res) => {
  const items = await service.lowStockReport();
  return ok(res, items);
});
