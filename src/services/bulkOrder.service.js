import BulkOrder from "../models/BulkOrder.js";
import ApiError from "../utils/ApiError.js";
import { emitCatalog } from "../sockets/emitters.js";

export async function create(payload, userId = null) {
  const doc = await BulkOrder.create({ ...payload, user: userId });
  emitCatalog("bulk_order:created", doc.toJSON());
  return doc;
}

export async function list({ status, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    BulkOrder.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    BulkOrder.countDocuments(filter),
  ]);
  return { items, total };
}

export async function setStatus(id, status) {
  const doc = await BulkOrder.findByIdAndUpdate(id, { status }, { new: true });
  if (!doc) throw ApiError.notFound("Bulk order not found");
  emitCatalog("bulk_order:updated", doc.toJSON());
  return doc;
}

export async function remove(id) {
  const doc = await BulkOrder.findByIdAndDelete(id);
  if (!doc) throw ApiError.notFound("Bulk order not found");
  emitCatalog("bulk_order:deleted", { id });
  return { deleted: true };
}
