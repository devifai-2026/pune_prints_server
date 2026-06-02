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
  const p = await service.getBySlug(req.params.slug);
  return ok(res, p.toJSON());
});

// --- admin
export const adminList = asyncHandler(async (req, res) => {
  const { items, total } = await service.adminList(req.query);
  return paginated(res, items.map((p) => p.toJSON()), {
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
