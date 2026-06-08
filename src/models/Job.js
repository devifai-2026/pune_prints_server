import mongoose from "mongoose";
import slugify from "slugify";

export const JOB_TYPES = ["full_time", "part_time", "internship", "contract"];

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    department: { type: String, default: "" },
    location: { type: String, default: "" },
    type: { type: String, enum: JOB_TYPES, default: "full_time" },
    description: { type: String, default: "" },
    isOpen: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + "-" + Math.random().toString(36).slice(2, 6);
  }
  next();
});

jobSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) { ret.id = ret._id; delete ret._id; return ret; },
});

export default mongoose.model("Job", jobSchema);
