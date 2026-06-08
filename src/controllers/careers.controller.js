import asyncHandler from "../utils/asyncHandler.js";
import { ok, created, paginated } from "../utils/respond.js";
import * as service from "../services/careers.service.js";

// Public
export const publicJobs = asyncHandler(async (_req, res) => {
  const jobs = await service.listOpenJobs();
  return ok(res, jobs.map((j) => j.toJSON()));
});
export const apply = asyncHandler(async (req, res) => {
  const doc = await service.apply(req.body);
  return created(res, { id: doc.id });
});

// Admin — jobs
export const adminJobs = asyncHandler(async (_req, res) => {
  const jobs = await service.listAllJobs();
  return ok(res, jobs.map((j) => j.toJSON()));
});
export const createJob = asyncHandler(async (req, res) => ok(res, (await service.createJob(req.body)).toJSON(), 201));
export const updateJob = asyncHandler(async (req, res) => ok(res, (await service.updateJob(req.params.id, req.body)).toJSON()));
export const removeJob = asyncHandler(async (req, res) => ok(res, await service.removeJob(req.params.id)));

// Admin — applications
export const adminApplications = asyncHandler(async (req, res) => {
  const { items, total } = await service.listApplications(req.query);
  return paginated(res, items.map((d) => d.toJSON()), { page: req.query.page, limit: req.query.limit, total });
});
export const setApplicationStatus = asyncHandler(async (req, res) => ok(res, (await service.setApplicationStatus(req.params.id, req.body.status)).toJSON()));
export const removeApplication = asyncHandler(async (req, res) => ok(res, await service.removeApplication(req.params.id)));
