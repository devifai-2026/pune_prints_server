import mongoose from "mongoose";
import slugify from "slugify";

// Legacy preset keys — kept for back-compat and the admin list `badge` filter.
// Badges are now free-form (admin-managed library), so the product badge
// schema no longer restricts to this enum.
export const BADGE_TYPES = ["best_seller", "flash_sale", "premium", "new", "sale", "eco"];

/**
 * An option within a group, e.g. group "Paper & Finish" → option "Soft Touch".
 * `priceDelta` is a display hint (e.g. "+₹80"); authoritative pricing lives on
 * variants.
 */
export const OPTION_TAG_STYLES = ["green", "yellow", "blue", "red"];

const optionSchema = new mongoose.Schema(
  {
    value: { type: String, required: true }, // machine key, e.g. "soft_touch"
    label: { type: String, required: true }, // display, e.g. "Soft Touch"
    sublabel: { type: String, default: "" }, // e.g. "Velvet feel" / "350gsm"
    priceDelta: { type: Number, default: 0 }, // display hint only
    // Per-option tag shown on the storefront, e.g. "Most Popular", "Save 40%".
    tag: { type: String, default: "" },
    tagStyle: { type: String, enum: OPTION_TAG_STYLES, default: "green" },
    image: { type: String, default: "" }, // legacy single swatch thumbnail
    // Per-option gallery — merged into the product gallery when this option is
    // selected on the storefront (e.g. Round-cut photos vs Flat-cut photos).
    images: { type: [String], default: [] },
  },
  { _id: false }
);

/**
 * A dynamic option group. Every product defines its own groups — Size, Paper
 * & Finish, Quantity, Cutting (Round/Flat), etc. Order matters for the UI.
 */
const optionGroupSchema = new mongoose.Schema(
  {
    key: { type: String, required: true }, // machine key, e.g. "finish"
    label: { type: String, required: true }, // display, e.g. "Paper & Finish"
    type: { type: String, enum: ["swatch", "list", "dropdown"], default: "list" },
    required: { type: Boolean, default: true },
    options: { type: [optionSchema], default: [] },
  },
  { _id: false }
);

/**
 * One concrete combination across all option groups, carrying its own price
 * and stock. `combo` maps groupKey -> optionValue, e.g.
 *   { size: "standard", finish: "matte", quantity: "500" }
 * This is the full price matrix + per-variant stock the shop runs on.
 */
const variantSchema = new mongoose.Schema(
  {
    combo: { type: mongoose.Schema.Types.Mixed, required: true },
    sku: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

// A badge is a snapshot picked from the admin badge library. `key` ties back
// to the library (and the old `type`), `label`/`color`/`textColor` are stored
// inline so the storefront renders without a lookup. Fully free-form.
const badgeSchema = new mongoose.Schema(
  {
    key: { type: String, default: "" },
    type: { type: String, default: "" }, // legacy alias of key
    label: { type: String, required: true },
    color: { type: String, default: "#1a56db" },     // background hex
    textColor: { type: String, default: "#ffffff" }, // text hex
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    // Reference to Category. categoryName is a denormalised snapshot for fast
    // listing/filtering and backward compat with the old string `category`.
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", index: true },
    categoryName: { type: String, index: true },
    // Subcategory within the category (slug + snapshot name). Optional.
    subcategory: { type: String, default: "", index: true },
    subcategoryName: { type: String, default: "" },

    description: { type: String, default: "" },
    // "Product details" bullet list (per-product). Global blocks (file reqs,
    // shipping) come from Settings and are merged in by the API.
    details: { type: [String], default: [] },

    // Lowest variant price, kept in sync on save for list cards & sorting.
    basePrice: { type: Number, required: true, min: 0, default: 0 },
    oldPrice: { type: Number, min: 0 },

    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    // How many times this product has been shared (incremented via the public
    // share endpoint). Useful for "trending"/social proof later.
    shareCount: { type: Number, default: 0 },

    images: { type: [String], default: [] },
    badges: { type: [badgeSchema], default: [] },

    optionGroups: { type: [optionGroupSchema], default: [] },
    variants: { type: [variantSchema], default: [] },

    // Per-product override of the low-stock threshold. When null, the
    // category threshold (then the global default) applies.
    lowStockThreshold: { type: Number, min: 0, default: null },

    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

productSchema.pre("validate", function (next) {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  // Keep basePrice/oldPrice in sync with the cheapest active variant so list
  // cards and "Total for N cards" reflect reality without a separate query.
  const active = (this.variants || []).filter((v) => v.isActive !== false);
  if (active.length) {
    const cheapest = active.reduce((m, v) => (v.price < m.price ? v : m), active[0]);
    this.basePrice = cheapest.price;
    if (cheapest.oldPrice) this.oldPrice = cheapest.oldPrice;
  }
  next();
});

// Total stock across all variants (0 if a simple product with no variants).
productSchema.virtual("totalStock").get(function () {
  return (this.variants || []).reduce((s, v) => s + (v.stock || 0), 0);
});

productSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Product", productSchema);
