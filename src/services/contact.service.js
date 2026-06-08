import ContactMessage from "../models/ContactMessage.js";
import ApiError from "../utils/ApiError.js";
import { emitCatalog } from "../sockets/emitters.js";

export async function create(payload) {
  const doc = await ContactMessage.create(payload);
  emitCatalog("contact_message:created", doc.toJSON());
  return doc;
}
export async function list({ status, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    ContactMessage.countDocuments(filter),
  ]);
  return { items, total };
}
export async function setStatus(id, status) {
  const doc = await ContactMessage.findByIdAndUpdate(id, { status }, { new: true });
  if (!doc) throw ApiError.notFound("Message not found");
  emitCatalog("contact_message:updated", doc.toJSON());
  return doc;
}
export async function remove(id) {
  const doc = await ContactMessage.findByIdAndDelete(id);
  if (!doc) throw ApiError.notFound("Message not found");
  emitCatalog("contact_message:deleted", { id });
  return { deleted: true };
}
