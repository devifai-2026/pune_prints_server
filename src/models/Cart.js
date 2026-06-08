import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: String,        // snapshot at add time
    productSlug: String,         // snapshot → link back to the PDP
    image: String,               // snapshot of the product cover image
    variant: String,             // e.g. "Standard 3.5x2 · Matte · 500"
    // Structured breakdown of the chosen options: [{ label, value }]
    options: { type: [{ label: String, value: String, _id: false }], default: [] },
    unitPrice: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1, default: 1 },
    designSnapshot: mongoose.Schema.Types.Mixed, // optional: layers JSON from Designer
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

cartSchema.virtual("subtotal").get(function () {
  return this.items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
});

cartSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Cart", cartSchema);
