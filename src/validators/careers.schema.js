import { z } from "zod";
import { JOB_TYPES } from "../models/Job.js";
import { APPLICATION_STATUSES } from "../models/JobApplication.js";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
export const idParamSchema = z.object({ id: objectId });

// --- Jobs (admin) ---
export const upsertJobSchema = z.object({
  title: z.string().min(2).max(140),
  department: z.string().max(80).optional().default(""),
  location: z.string().max(120).optional().default(""),
  type: z.enum(JOB_TYPES).default("full_time"),
  description: z.string().max(5000).optional().default(""),
  isOpen: z.boolean().default(true),
  order: z.number().int().optional(),
});

// --- Applications ---
export const createApplicationSchema = z.object({
  jobId: objectId.optional(),
  jobTitle: z.string().max(140).optional().default(""),
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(30).optional().default(""),
  education: z.string().max(200).optional().default(""),
  cvUrl: z.string().url("Provide a valid CV link").or(z.literal("")).optional().default(""),
  message: z.string().max(2000).optional().default(""),
});

export const listApplicationsQuerySchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const updateApplicationStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
});
