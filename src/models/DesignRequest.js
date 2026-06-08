import mongoose from "mongoose";

export const DESIGN_REQUEST_STATUSES = ["new", "in_progress", "contacted", "closed"];

/**
 * A "Hire a designer" enquiry submitted from the storefront. Public create;
 * admins view and update status.
 */
const designRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: "" },
    productType: { type: String, default: "" }, // e.g. "Premium Visiting Cards"
    budget: { type: String, default: "" },
    message: { type: String, default: "" },
    status: { type: String, enum: DESIGN_REQUEST_STATUSES, default: "new", index: true },
    // Optional link back to a logged-in user, if any.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

designRequestSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("DesignRequest", designRequestSchema);
