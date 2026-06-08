import mongoose from "mongoose";

// Address-book entries owned by a user. A customer can save many addresses,
// each tagged Home / Office / Other, and pick one at checkout.
export const ADDRESS_LABELS = ["Home", "Office", "Other"];

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, enum: ADDRESS_LABELS, default: "Home" },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, default: "", trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, default: "", trim: true },
    pincode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

addressSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.user;
    return ret;
  },
});

export default mongoose.model("Address", addressSchema);
