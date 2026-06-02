import asyncHandler from "../utils/asyncHandler.js";
import { ok, created } from "../utils/respond.js";
import * as service from "../services/cart.service.js";

export const get = asyncHandler(async (req, res) => {
  const cart = await service.get(req.user.id);
  return ok(res, cart.toJSON());
});

export const addItem = asyncHandler(async (req, res) => {
  const cart = await service.addItem(req.user.id, req.body);
  return created(res, cart.toJSON());
});

export const updateItem = asyncHandler(async (req, res) => {
  const cart = await service.updateItem(req.user.id, req.params.itemId, req.body);
  return ok(res, cart.toJSON());
});

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await service.removeItem(req.user.id, req.params.itemId);
  return ok(res, cart.toJSON());
});

export const clear = asyncHandler(async (req, res) => {
  const cart = await service.clear(req.user.id);
  return ok(res, cart.toJSON());
});
