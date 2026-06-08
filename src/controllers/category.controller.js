import asyncHandler from "../utils/asyncHandler.js";
import { ok, created } from "../utils/respond.js";
import * as service from "../services/category.service.js";

export const listPublic = asyncHandler(async (_req, res) => {
  const items = await service.listPublic();
  return ok(res, items.map((c) => c.toJSON()));
});

export const detail = asyncHandler(async (req, res) => {
  const c = await service.getByIdOrSlug(req.params.idOrSlug);
  return ok(res, c.toJSON());
});

// --- admin
export const adminList = asyncHandler(async (req, res) => {
  const items = await service.listAll(req.query);
  return ok(res, items); // already plain objects with productCount
});

export const create = asyncHandler(async (req, res) => {
  const c = await service.create(req.body);
  return created(res, c.toJSON());
});

export const update = asyncHandler(async (req, res) => {
  const c = await service.update(req.params.id, req.body);
  return ok(res, c.toJSON());
});

export const remove = asyncHandler(async (req, res) => {
  const r = await service.remove(req.params.id);
  return ok(res, r);
});
