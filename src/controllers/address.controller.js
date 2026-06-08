import asyncHandler from "../utils/asyncHandler.js";
import { ok, created } from "../utils/respond.js";
import * as service from "../services/address.service.js";

const uid = (req) => req.user._id;

export const list = asyncHandler(async (req, res) => {
  return ok(res, await service.listForUser(uid(req)));
});

export const create = asyncHandler(async (req, res) => {
  return created(res, await service.create(uid(req), req.body));
});

export const update = asyncHandler(async (req, res) => {
  return ok(res, await service.update(uid(req), req.params.id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  return ok(res, await service.remove(uid(req), req.params.id));
});

export const setDefault = asyncHandler(async (req, res) => {
  return ok(res, await service.setDefault(uid(req), req.params.id));
});
