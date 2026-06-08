import Job from "../models/Job.js";
import JobApplication from "../models/JobApplication.js";
import ApiError from "../utils/ApiError.js";
import { emitCatalog } from "../sockets/emitters.js";

// --- Jobs ---
export async function listOpenJobs() {
  return Job.find({ isOpen: true }).sort({ order: 1, createdAt: -1 });
}
export async function listAllJobs() {
  return Job.find().sort({ order: 1, createdAt: -1 });
}
export async function createJob(payload) {
  const job = await Job.create(payload);
  emitCatalog("job:updated", job.toJSON());
  return job;
}
export async function updateJob(id, payload) {
  const job = await Job.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!job) throw ApiError.notFound("Job not found");
  emitCatalog("job:updated", job.toJSON());
  return job;
}
export async function removeJob(id) {
  const job = await Job.findByIdAndDelete(id);
  if (!job) throw ApiError.notFound("Job not found");
  emitCatalog("job:deleted", { id });
  return { deleted: true };
}

// --- Applications ---
export async function apply(payload) {
  let jobTitle = payload.jobTitle || "";
  if (payload.jobId) {
    const job = await Job.findById(payload.jobId);
    if (job) jobTitle = job.title;
  }
  const doc = await JobApplication.create({
    job: payload.jobId || null,
    jobTitle,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    education: payload.education,
    cvUrl: payload.cvUrl,
    message: payload.message,
  });
  emitCatalog("application:created", doc.toJSON());
  return doc;
}
export async function listApplications({ status, page, limit }) {
  const filter = {};
  if (status) filter.status = status;
  const [items, total] = await Promise.all([
    JobApplication.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    JobApplication.countDocuments(filter),
  ]);
  return { items, total };
}
export async function setApplicationStatus(id, status) {
  const doc = await JobApplication.findByIdAndUpdate(id, { status }, { new: true });
  if (!doc) throw ApiError.notFound("Application not found");
  emitCatalog("application:updated", doc.toJSON());
  return doc;
}
export async function removeApplication(id) {
  const doc = await JobApplication.findByIdAndDelete(id);
  if (!doc) throw ApiError.notFound("Application not found");
  emitCatalog("application:deleted", { id });
  return { deleted: true };
}
