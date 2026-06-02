import asyncHandler from "../utils/asyncHandler.js";
import { ok, created, paginated } from "../utils/respond.js";
import * as service from "../services/template.service.js";

// Public — only published.
export const listPublic = asyncHandler(async (req, res) => {
  const { items, total } = await service.listPublic(req.query);
  return paginated(res, items.map((t) => t.toJSON()), {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const getBySlugOrId = asyncHandler(async (req, res) => {
  const tpl = await service.getBySlugOrId(req.params.idOrSlug);
  return ok(res, tpl.toJSON());
});

// Admin
export const listAdmin = asyncHandler(async (req, res) => {
  const { items, total } = await service.listAll(req.query);
  return paginated(res, items.map((t) => t.toJSON()), {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const createAdmin = asyncHandler(async (req, res) => {
  const tpl = await service.create(req.body, req.user);
  return created(res, tpl.toJSON());
});

export const updateAdmin = asyncHandler(async (req, res) => {
  const tpl = await service.update(req.params.id, req.body);
  return ok(res, tpl.toJSON());
});

export const deleteAdmin = asyncHandler(async (req, res) => {
  const r = await service.remove(req.params.id);
  return ok(res, r);
});

export const publishAdmin = asyncHandler(async (req, res) => {
  const tpl = await service.publish(req.params.id, true);
  return ok(res, tpl.toJSON());
});

export const unpublishAdmin = asyncHandler(async (req, res) => {
  const tpl = await service.publish(req.params.id, false);
  return ok(res, tpl.toJSON());
});
