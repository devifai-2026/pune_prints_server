import mongoose from "mongoose";
import slugify from "slugify";

// Reuses the exact layer schema the Designer writes — this is the contract.
// Strict:false on the layer subdoc so future layer kinds (image filters, gradients)
// don't require a migration.
const layerSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["text", "shape", "image"], required: true },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    w: { type: Number, required: true },
    h: { type: Number, required: true },
    // type=text
    text: String,
    fontSize: Number,
    color: String,
    align: { type: String, enum: ["left", "center", "right"] },
    bold: Boolean,
    italic: Boolean,
    underline: Boolean,
    // type=shape
    shape: { type: String, enum: ["rect", "circle", "triangle", "line", "star", "heart"] },
    fill: String,
    // type=image
    src: String,
  },
  { _id: false, strict: false }
);

const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: {
      type: String,
      enum: ["Professional", "Modern", "Minimal", "Creative", "Premium"],
      default: "Professional",
      index: true,
    },
    productType: { type: String, default: "visiting-cards", index: true },
    bg: { type: String, default: "#ffffff" },
    layers: { type: [layerSchema], default: [] },
    thumbnailUrl: String,
    isPublished: { type: Boolean, default: true, index: true },
    version: { type: Number, default: 1 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

templateSchema.pre("validate", function (next) {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

templateSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model("Template", templateSchema);
