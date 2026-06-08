import mongoose from "mongoose";

/**
 * Key/value store for global, admin-managed content that populates across
 * every product (so it's authored once, not per product). Each row is a
 * singleton keyed by `key`.
 *
 * Known keys:
 *   design_file_requirements  — "Design & file requirements" block
 *   shipping_returns          — "Shipping & returns" block
 *   default_low_stock_threshold — global fallback threshold (number-as-string)
 *
 * `value` is Mixed so a setting can be a string (rich text / markdown), a
 * number, or a structured object as needs grow.
 */
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    label: { type: String, default: "" },
    value: { type: mongoose.Schema.Types.Mixed, default: "" },
  },
  { timestamps: true }
);

settingSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Setting", settingSchema);
