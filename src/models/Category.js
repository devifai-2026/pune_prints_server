import mongoose from "mongoose";
import slugify from "slugify";

// A subcategory under a category. `slug` is unique within its category and is
// what products reference + what the storefront filters/links by.
const subcategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true },
    isActive: { type: Boolean, default: true }, // admin can toggle off
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

/**
 * Categories mirror the fixed navbar taxonomy. They are seeded once and the
 * fixed ones cannot be deleted via the API (isFixed = true). Admins can edit
 * presentation (order, image, blurb), the per-category low-stock threshold,
 * and the list of subcategories shown in the navbar + product filters.
 */
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    order: { type: Number, default: 0, index: true },
    subcategories: { type: [subcategorySchema], default: [] },
    // Per-category low-stock warning threshold (units). Default 10.
    lowStockThreshold: { type: Number, default: 10, min: 0 },
    // Fixed = part of the seeded navbar taxonomy; can't be deleted via API.
    isFixed: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

categorySchema.pre("validate", function (next) {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

categorySchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Category", categorySchema);
