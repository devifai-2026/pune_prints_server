import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

// Full saved products (newest first) for the wishlist page / grid.
export async function listForUser(userId) {
  const rows = await Wishlist.find({ user: userId }).sort({ createdAt: -1 }).populate("product");
  // Drop entries whose product was deleted; return the product cards.
  return rows.filter((r) => r.product).map((r) => r.product.toJSON());
}

// Lightweight id list for hydrating heart states across the catalog.
export async function idsForUser(userId) {
  const rows = await Wishlist.find({ user: userId }).select("product");
  return rows.map((r) => String(r.product));
}

export async function add(userId, productId) {
  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound("Product not found");
  // Idempotent: the compound unique index makes a duplicate a no-op.
  await Wishlist.updateOne(
    { user: userId, product: productId },
    { $setOnInsert: { user: userId, product: productId } },
    { upsert: true }
  );
  return { saved: true, productId };
}

export async function remove(userId, productId) {
  await Wishlist.deleteOne({ user: userId, product: productId });
  return { saved: false, productId };
}

// Flip membership; returns the resulting state.
export async function toggle(userId, productId) {
  const existing = await Wishlist.findOne({ user: userId, product: productId });
  if (existing) {
    await existing.deleteOne();
    return { saved: false, productId };
  }
  return add(userId, productId);
}
