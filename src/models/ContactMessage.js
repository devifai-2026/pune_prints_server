import mongoose from "mongoose";

export const CONTACT_STATUSES = ["new", "read", "replied", "closed"];

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    subject: { type: String, default: "" },
    message: { type: String, required: true },
    status: { type: String, enum: CONTACT_STATUSES, default: "new", index: true },
  },
  { timestamps: true }
);

contactMessageSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) { ret.id = ret._id; delete ret._id; return ret; },
});

export default mongoose.model("ContactMessage", contactMessageSchema);
