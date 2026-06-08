import { z } from "zod";
import { DESIGN_REQUEST_STATUSES } from "../models/DesignRequest.js";

export const createDesignRequestSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(30).optional().default(""),
  productType: z.string().max(120).optional().default(""),
  budget: z.string().max(60).optional().default(""),
  message: z.string().max(2000).optional().default(""),
});

export const listDesignRequestsQuerySchema = z.object({
  status: z.enum(DESIGN_REQUEST_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const updateStatusSchema = z.object({
  status: z.enum(DESIGN_REQUEST_STATUSES),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid id"),
});
