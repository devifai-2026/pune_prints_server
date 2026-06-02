import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

export async function list({ category, q, page, limit }) {
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (q) filter.name = { $regex: q, $options: "i" };

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  return { items, total };
}

export async function getBySlug(slug) {
  const p = await Product.findOne({ slug, isActive: true });
  if (!p) throw ApiError.notFound("Product not found");
  return p;
}

// --- admin
export async function adminList({ page, limit }) {
  const [items, total] = await Promise.all([
    Product.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(),
  ]);
  return { items, total };
}

export async function create(payload) {
  return Product.create(payload);
}

export async function update(id, payload) {
  const p = await Product.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!p) throw ApiError.notFound("Product not found");
  return p;
}

export async function remove(id) {
  const p = await Product.findByIdAndDelete(id);
  if (!p) throw ApiError.notFound("Product not found");
  return { deleted: true };
}
