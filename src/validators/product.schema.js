import { z } from "zod";

export const productListQuerySchema = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});

export const upsertProductSchema = z.object({
  name: z.string().min(2).max(120),
  category: z.string().min(2),
  description: z.string().optional(),
  basePrice: z.number().min(0),
  oldPrice: z.number().min(0).optional(),
  images: z.array(z.string().url()).default([]),
  specs: z.record(z.any()).default({}),
  isActive: z.boolean().default(true),
});
