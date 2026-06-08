import { z } from "zod";
import { CONTACT_STATUSES } from "../models/ContactMessage.js";

export const createContactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(30).optional().default(""),
  subject: z.string().max(160).optional().default(""),
  message: z.string().min(5).max(3000),
});

export const listContactQuerySchema = z.object({
  status: z.enum(CONTACT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const updateContactStatusSchema = z.object({
  status: z.enum(CONTACT_STATUSES),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid id"),
});
