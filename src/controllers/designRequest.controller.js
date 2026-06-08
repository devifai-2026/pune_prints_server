import asyncHandler from "../utils/asyncHandler.js";
import { ok, created, paginated } from "../utils/respond.js";
import * as service from "../services/designRequest.service.js";

// Public: submit a "Hire a designer" enquiry.
export const submit = asyncHandler(async (req, res) => {
  const doc = await service.create(req.body, req.user?._id || null);
  return created(res, { id: doc.id });
});

// --- admin
export const adminList = asyncHandler(async (req, res) => {
  const { items, total } = await service.list(req.query);
  return paginated(res, items.map((d) => d.toJSON()), {
    page: req.query.page, limit: req.query.limit, total,
  });
});

export const setStatus = asyncHandler(async (req, res) => {
  const doc = await service.setStatus(req.params.id, req.body.status);
  return ok(res, doc.toJSON());
});

export const remove = asyncHandler(async (req, res) => {
  const r = await service.remove(req.params.id);
  return ok(res, r);
});
