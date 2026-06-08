import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

async function getOrCreate(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

export async function get(userId) {
  return getOrCreate(userId);
}

export async function addItem(userId, item) {
  const product = await Product.findById(item.product);
  if (!product) throw ApiError.notFound("Product not found");
  const cart = await getOrCreate(userId);
  cart.items.push({
    product: product._id,
    productName: product.name,
    productSlug: product.slug,
    // Snapshot the cover image so the cart shows the photo even if the
    // catalog changes later.
    image: product.images?.[0] || "",
    variant: item.variant,
    options: Array.isArray(item.options) ? item.options : [],
    unitPrice: item.unitPrice,
    qty: item.qty,
    designSnapshot: item.designSnapshot,
  });
  await cart.save();
  return cart;
}

export async function updateItem(userId, itemId, { qty }) {
  const cart = await getOrCreate(userId);
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound("Item not in cart");
  item.qty = qty;
  await cart.save();
  return cart;
}

export async function removeItem(userId, itemId) {
  const cart = await getOrCreate(userId);
  const item = cart.items.id(itemId);
  if (!item) throw ApiError.notFound("Item not in cart");
  item.deleteOne();
  await cart.save();
  return cart;
}

export async function clear(userId) {
  const cart = await getOrCreate(userId);
  cart.items = [];
  await cart.save();
  return cart;
}
