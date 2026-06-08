import asyncHandler from "../utils/asyncHandler.js";
import { ok, created } from "../utils/respond.js";
import * as service from "../services/wishlist.service.js";

const uid = (req) => req.user._id;

// Full product cards.
export const list = asyncHandler(async (req, res) => {
  return ok(res, await service.listForUser(uid(req)));
});

// Just the saved product ids (to hydrate heart icons cheaply).
export const ids = asyncHandler(async (req, res) => {
  return ok(res, await service.idsForUser(uid(req)));
});

export const add = asyncHandler(async (req, res) => {
  return created(res, await service.add(uid(req), req.params.productId));
});

export const remove = asyncHandler(async (req, res) => {
  return ok(res, await service.remove(uid(req), req.params.productId));
});

export const toggle = asyncHandler(async (req, res) => {
  return ok(res, await service.toggle(uid(req), req.params.productId));
});
