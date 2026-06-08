import slugify from "slugify";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import { emitCatalog } from "../sockets/emitters.js";

// Ensure every subcategory has a stable slug (derived from name if missing).
function normalizeSubcategories(subs) {
  if (!Array.isArray(subs)) return undefined;
  return subs
    .filter((s) => s && s.name && s.name.trim())
    .map((s, i) => ({
      name: s.name.trim(),
      slug: s.slug || slugify(s.name, { lower: true, strict: true }),
      isActive: s.isActive !== false,
      order: s.order ?? i,
    }));
}

export async function listPublic() {
  const items = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
  return items;
}

export async function listAll({ includeInactive } = {}) {
  const filter = includeInactive ? {} : { isActive: true };
  const items = await Category.find(filter).sort({ order: 1, name: 1 });
  // Attach a live product count per category for the admin list.
  const counts = await Product.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = counts.reduce((m, c) => {
    if (c._id) m[String(c._id)] = c.count;
    return m;
  }, {});
  return items.map((c) => ({ ...c.toJSON(), productCount: countMap[String(c.id)] || 0 }));
}

export async function getByIdOrSlug(idOrSlug) {
  const isObjectId = /^[a-f\d]{24}$/i.test(idOrSlug);
  const cat = isObjectId
    ? await Category.findById(idOrSlug)
    : await Category.findOne({ slug: idOrSlug });
  if (!cat) throw ApiError.notFound("Category not found");
  return cat;
}

export async function create(payload) {
  // New admin-created categories are never "fixed".
  const subs = normalizeSubcategories(payload.subcategories);
  const cat = await Category.create({ ...payload, ...(subs ? { subcategories: subs } : {}), isFixed: false });
  emitCatalog("category:updated", cat.toJSON());
  return cat;
}

export async function update(id, payload) {
  // isFixed / slug are immutable via API.
  const { isFixed, slug, ...safe } = payload;
  const subs = normalizeSubcategories(safe.subcategories);
  if (subs) safe.subcategories = subs;
  const cat = await Category.findByIdAndUpdate(id, safe, { new: true, runValidators: true });
  if (!cat) throw ApiError.notFound("Category not found");
  emitCatalog("category:updated", cat.toJSON());
  return cat;
}

export async function remove(id) {
  const cat = await Category.findById(id);
  if (!cat) throw ApiError.notFound("Category not found");
  if (cat.isFixed) throw ApiError.forbidden("Fixed categories can't be deleted");
  const productCount = await Product.countDocuments({ category: id });
  if (productCount > 0) {
    throw ApiError.conflict(`Category has ${productCount} product(s); move or delete them first`);
  }
  await cat.deleteOne();
  emitCatalog("category:deleted", { id });
  return { deleted: true };
}
