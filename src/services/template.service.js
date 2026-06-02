import Template from "../models/Template.js";
import ApiError from "../utils/ApiError.js";
import { emitTemplate } from "../sockets/emitters.js";

export async function listPublic({ category, productType, page, limit }) {
  const filter = { isPublished: true };
  if (category) filter.category = category;
  if (productType) filter.productType = productType;

  const [items, total] = await Promise.all([
    Template.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Template.countDocuments(filter),
  ]);
  return { items, total };
}

export async function listAll({ category, productType, page, limit, includeDrafts }) {
  const filter = {};
  if (!includeDrafts) filter.isPublished = true;
  if (category) filter.category = category;
  if (productType) filter.productType = productType;

  const [items, total] = await Promise.all([
    Template.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("createdBy", "name email"),
    Template.countDocuments(filter),
  ]);
  return { items, total };
}

export async function getBySlugOrId(idOrSlug) {
  const isObjectId = /^[a-f\d]{24}$/i.test(idOrSlug);
  const tpl = isObjectId
    ? await Template.findById(idOrSlug)
    : await Template.findOne({ slug: idOrSlug });
  if (!tpl) throw ApiError.notFound("Template not found");
  return tpl;
}

export async function create(payload, user) {
  const tpl = await Template.create({ ...payload, createdBy: user.id });
  emitTemplate("template:created", tpl.toJSON());
  return tpl;
}

export async function update(id, payload) {
  const tpl = await Template.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!tpl) throw ApiError.notFound("Template not found");
  // Bump version any time content changes — clients can use this for cache busting.
  tpl.version += 1;
  await tpl.save();
  emitTemplate("template:updated", tpl.toJSON());
  return tpl;
}

export async function remove(id) {
  const tpl = await Template.findByIdAndDelete(id);
  if (!tpl) throw ApiError.notFound("Template not found");
  emitTemplate("template:deleted", { id: tpl.id });
  return { deleted: true };
}

export async function publish(id, publish = true) {
  const tpl = await Template.findByIdAndUpdate(id, { isPublished: publish }, { new: true });
  if (!tpl) throw ApiError.notFound("Template not found");
  emitTemplate(publish ? "template:created" : "template:deleted", tpl.toJSON());
  return tpl;
}
