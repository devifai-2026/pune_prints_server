import DesignRequest from "../models/DesignRequest.js";
import ApiError from "../utils/ApiError.js";
import { emitCatalog } from "../sockets/emitters.js";

export async function create(payload, userId = null) {
  const doc = await DesignRequest.create({ ...payload, user: userId });
  // Notify admins live (they listen on /catalog).
  emitCatalog("design_request:created", doc.toJSON());
  return doc;
}

export async function list({ status, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    DesignRequest.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    DesignRequest.countDocuments(filter),
  ]);
  return { items, total };
}

export async function setStatus(id, status) {
  const doc = await DesignRequest.findByIdAndUpdate(id, { status }, { new: true });
  if (!doc) throw ApiError.notFound("Request not found");
  emitCatalog("design_request:updated", doc.toJSON());
  return doc;
}

export async function remove(id) {
  const doc = await DesignRequest.findByIdAndDelete(id);
  if (!doc) throw ApiError.notFound("Request not found");
  emitCatalog("design_request:deleted", { id });
  return { deleted: true };
}

export async function counts() {
  const rows = await DesignRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  return rows.reduce((m, r) => ({ ...m, [r._id]: r.count }), {});
}
