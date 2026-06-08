import { z } from "zod";

export const categoryListQuerySchema = z.object({
  includeInactive: z.coerce.boolean().default(false),
});

const subcategorySchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).optional(), // auto-derived from name server-side if omitted
  isActive: z.boolean().default(true),
  order: z.number().int().optional(),
});

// Create allows a free-form (non-fixed) category. Fixed ones come from seed.
export const createCategorySchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().optional().default(""),
  image: z.string().url().or(z.literal("")).optional().default(""),
  order: z.number().int().optional(),
  subcategories: z.array(subcategorySchema).optional().default([]),
  lowStockThreshold: z.number().int().min(0).default(10),
  isActive: z.boolean().default(true),
});

// Update — name editable but slug stays stable; fixed categories can't change
// their `isFixed` flag (ignored if sent).
export const updateCategorySchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().optional(),
  image: z.string().url().or(z.literal("")).optional(),
  order: z.number().int().optional(),
  subcategories: z.array(subcategorySchema).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid id"),
});
