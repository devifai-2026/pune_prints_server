import mongoose from "mongoose";

export const BULK_ORDER_STATUSES = ["new", "quoted", "in_progress", "closed"];

/**
 * A bulk-order enquiry from the storefront footer "Bulk Orders" form.
 * Public create; admins view + update status.
 */
const bulkOrderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    productType: { type: String, default: "" },
    quantity: { type: String, default: "" },
    message: { type: String, default: "" },
    status: { type: String, enum: BULK_ORDER_STATUSES, default: "new", index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

bulkOrderSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("BulkOrder", bulkOrderSchema);
