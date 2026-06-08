import Address from "../models/Address.js";
import ApiError from "../utils/ApiError.js";

export async function listForUser(userId) {
  const rows = await Address.find({ user: userId }).sort({ isDefault: -1, updatedAt: -1 });
  return rows.map((r) => r.toJSON());
}

// If this address is the user's first, or flagged default, make it the sole
// default (clearing any previous default).
async function applyDefaultRules(userId, doc) {
  const count = await Address.countDocuments({ user: userId });
  if (count === 1) doc.isDefault = true;
  if (doc.isDefault) {
    await Address.updateMany({ user: userId, _id: { $ne: doc._id } }, { $set: { isDefault: false } });
  }
}

export async function create(userId, data) {
  const doc = await Address.create({ ...data, user: userId });
  await applyDefaultRules(userId, doc);
  await doc.save();
  return doc.toJSON();
}

async function owned(userId, id) {
  const doc = await Address.findOne({ _id: id, user: userId });
  if (!doc) throw ApiError.notFound("Address not found");
  return doc;
}

export async function update(userId, id, data) {
  const doc = await owned(userId, id);
  Object.assign(doc, data);
  await applyDefaultRules(userId, doc);
  await doc.save();
  return doc.toJSON();
}

export async function remove(userId, id) {
  const doc = await owned(userId, id);
  const wasDefault = doc.isDefault;
  await doc.deleteOne();
  // Promote another address to default if we removed the default one.
  if (wasDefault) {
    const next = await Address.findOne({ user: userId }).sort({ updatedAt: -1 });
    if (next) { next.isDefault = true; await next.save(); }
  }
  return { deleted: true };
}

export async function setDefault(userId, id) {
  const doc = await owned(userId, id);
  await Address.updateMany({ user: userId, _id: { $ne: doc._id } }, { $set: { isDefault: false } });
  doc.isDefault = true;
  await doc.save();
  return doc.toJSON();
}
