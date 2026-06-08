import mongoose from "mongoose";

export const APPLICATION_STATUSES = ["new", "reviewing", "shortlisted", "rejected", "hired"];

const jobApplicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", default: null },
    jobTitle: { type: String, default: "" }, // snapshot
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    education: { type: String, default: "" }, // college / qualification
    cvUrl: { type: String, default: "" }, // link to CV (Drive/Dropbox/LinkedIn)
    message: { type: String, default: "" },
    status: { type: String, enum: APPLICATION_STATUSES, default: "new", index: true },
  },
  { timestamps: true }
);

jobApplicationSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) { ret.id = ret._id; delete ret._id; return ret; },
});

export default mongoose.model("JobApplication", jobApplicationSchema);
