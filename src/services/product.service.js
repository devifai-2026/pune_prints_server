import Product from "../models/Product.js";
import Category from "../models/Category.js";
import ApiError from "../utils/ApiError.js";
import config from "../config/env.js";
import { emitCatalog } from "../sockets/emitters.js";
import * as settingService from "./setting.service.js";

// Resolve the effective low-stock threshold for a product:
//   product.lowStockThreshold ?? category.lowStockThreshold ?? global default
function resolveThreshold(product, categoryDoc, globalDefault) {
  if (product.lowStockThreshold != null) return product.lowStockThreshold;
  if (categoryDoc?.lowStockThreshold != null) return categoryDoc.lowStockThreshold;
  return globalDefault;
}

// Decorate a product JSON with stock status against its threshold.
function withStockStatus(json, threshold) {
  const variants = json.variants || [];
  const totalStock = variants.reduce((s, v) => s + (v.stock || 0), 0);
  const lowVariants = variants
    .filter((v) => v.isActive !== false && (v.stock || 0) <= threshold)
    .map((v) => ({ id: v.id || v._id, combo: v.combo, stock: v.stock }));
  const outOfStock = variants.length > 0 && totalStock === 0;
  return {
    ...json,
    lowStockThresholdEffective: threshold,
    totalStock,
    stockStatus: outOfStock ? "out_of_stock" : lowVariants.length ? "low" : "ok",
    lowStockVariants: lowVariants,
  };
}

async function categoryFilterId(categoryParam) {
  if (!categoryParam) return null;
  const isObjectId = /^[a-f\d]{24}$/i.test(categoryParam);
  if (isObjectId) return categoryParam;
  const cat = await Category.findOne({ slug: categoryParam });
  return cat ? cat.id : "__none__"; // sentinel so an unknown slug yields no results
}

export async function list({ category, subcategory, q, badge, page, limit }) {
  const filter = { isActive: true };
  const catId = await categoryFilterId(category);
  if (catId) filter.category = catId;
  if (subcategory) filter.subcategory = subcategory;
  if (q) filter.name = { $regex: q, $options: "i" };
  if (badge) filter.$or = [{ "badges.key": badge }, { "badges.type": badge }];

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  return { items, total };
}

export async function getBySlug(slug) {
  const p = await Product.findOne({ slug, isActive: true }).populate("category");
  if (!p) throw ApiError.notFound("Product not found");

  // Merge in the global content blocks set by the admin (authored once).
  const settings = await settingService.getMap();
  const globalDefault = await settingService.defaultLowStockThreshold();
  const threshold = resolveThreshold(p, p.category, globalDefault);

  const json = withStockStatus(p.toJSON(), threshold);
  json.global = {
    designFileRequirements: settings[settingService.SETTING_KEYS.DESIGN_FILE_REQUIREMENTS] || "",
    shippingReturns: settings[settingService.SETTING_KEYS.SHIPPING_RETURNS] || "",
  };
  return json;
}

// Record a share and return the canonical storefront link for this product.
// Atomic $inc so concurrent shares don't clobber the count.
export async function share(slug) {
  const p = await Product.findOneAndUpdate(
    { slug, isActive: true },
    { $inc: { shareCount: 1 } },
    { new: true }
  );
  if (!p) throw ApiError.notFound("Product not found");
  return {
    slug: p.slug,
    name: p.name,
    // Mirrors the storefront PDP route: /business-cards?slug=<slug>
    url: `${config.storefrontUrl}/business-cards?slug=${encodeURIComponent(p.slug)}`,
    shareCount: p.shareCount,
  };
}

// --- admin
export async function adminList({ category, subcategory, q, badge, lowStock, page, limit }) {
  const filter = {};
  const catId = await categoryFilterId(category);
  if (catId) filter.category = catId;
  if (subcategory) filter.subcategory = subcategory;
  if (q) filter.name = { $regex: q, $options: "i" };
  if (badge) filter.$or = [{ "badges.key": badge }, { "badges.type": badge }];

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("category"),
    Product.countDocuments(filter),
  ]);

  const globalDefault = await settingService.defaultLowStockThreshold();
  let decorated = items.map((p) =>
    withStockStatus(p.toJSON(), resolveThreshold(p, p.category, globalDefault))
  );
  if (lowStock) decorated = decorated.filter((p) => p.stockStatus !== "ok");
  return { items: decorated, total: lowStock ? decorated.length : total };
}

async function denormCategory(payload) {
  const cat = await Category.findById(payload.category);
  if (!cat) throw ApiError.badRequest("Invalid category");
  return cat;
}

// Resolve the snapshot subcategory name from the category's subcategory list.
function subcatName(cat, slug) {
  if (!slug) return "";
  const sc = (cat.subcategories || []).find((s) => s.slug === slug);
  return sc ? sc.name : "";
}

export async function create(payload) {
  const cat = await denormCategory(payload);
  const p = await Product.create({
    ...payload,
    categoryName: cat.name,
    subcategoryName: subcatName(cat, payload.subcategory),
  });
  emitCatalog("product:created", p.toJSON());
  await checkAndEmitLowStock(p, cat);
  return p;
}

export async function update(id, payload) {
  // Use save() so the pre-validate hook recomputes basePrice from variants.
  const p = await Product.findById(id);
  if (!p) throw ApiError.notFound("Product not found");
  if (payload.category) {
    const cat = await denormCategory(payload);
    payload.categoryName = cat.name;
    if (payload.subcategory !== undefined) payload.subcategoryName = subcatName(cat, payload.subcategory);
  }
  Object.assign(p, payload);
  await p.save();
  await p.populate("category");
  emitCatalog("product:updated", p.toJSON());
  await checkAndEmitLowStock(p, p.category);
  return p;
}

export async function remove(id) {
  const p = await Product.findByIdAndDelete(id);
  if (!p) throw ApiError.notFound("Product not found");
  emitCatalog("product:deleted", { id: p.id });
  return { deleted: true };
}

// Adjust stock for one variant (absolute `set` or signed `delta`).
export async function adjustStock(id, { variantId, set, delta }) {
  const p = await Product.findById(id);
  if (!p) throw ApiError.notFound("Product not found");
  const variant = p.variants.id(variantId);
  if (!variant) throw ApiError.notFound("Variant not found");

  if (set !== undefined) variant.stock = set;
  else variant.stock = Math.max(0, (variant.stock || 0) + delta);

  await p.save();
  await p.populate("category");
  emitCatalog("product:updated", p.toJSON());
  await checkAndEmitLowStock(p, p.category);

  const globalDefault = await settingService.defaultLowStockThreshold();
  return withStockStatus(p.toJSON(), resolveThreshold(p, p.category, globalDefault));
}

// Emit a low-stock alert (admins listen on /catalog) when any active variant
// is at/under the effective threshold.
async function checkAndEmitLowStock(product, categoryDoc) {
  const globalDefault = await settingService.defaultLowStockThreshold();
  const threshold = resolveThreshold(product, categoryDoc, globalDefault);
  const low = (product.variants || []).filter(
    (v) => v.isActive !== false && (v.stock || 0) <= threshold
  );
  if (low.length) {
    emitCatalog("product:lowstock", {
      id: product.id,
      name: product.name,
      threshold,
      variants: low.map((v) => ({ id: v._id, combo: v.combo, stock: v.stock })),
    });
  }
}

// Admin dashboard helper: every product with at least one low/out variant.
export async function lowStockReport() {
  const products = await Product.find({ isActive: true }).populate("category");
  const globalDefault = await settingService.defaultLowStockThreshold();
  const out = [];
  for (const p of products) {
    const threshold = resolveThreshold(p, p.category, globalDefault);
    const decorated = withStockStatus(p.toJSON(), threshold);
    if (decorated.stockStatus !== "ok") out.push(decorated);
  }
  return out;
}
