import asyncHandler from "../utils/asyncHandler.js";
import { ok } from "../utils/respond.js";
import * as service from "../services/setting.service.js";

// Public: the global content map (file requirements, shipping) for storefront.
export const publicMap = asyncHandler(async (_req, res) => {
  const map = await service.getMap();
  return ok(res, map);
});

// --- admin
export const adminList = asyncHandler(async (_req, res) => {
  const items = await service.getAll();
  return ok(res, items);
});

export const upsert = asyncHandler(async (req, res) => {
  const row = await service.upsert(req.params.key, req.body.value, req.body.label);
  return ok(res, row);
});

export const bulkUpsert = asyncHandler(async (req, res) => {
  const map = await service.upsertMany(req.body);
  return ok(res, map);
});
