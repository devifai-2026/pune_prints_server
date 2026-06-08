import { z } from "zod";
import { BADGE_TYPES } from "../models/Product.js";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const productListQuerySchema = z.object({
  category: z.string().optional(), // category slug or id
  subcategory: z.string().optional(), // subcategory slug
  q: z.string().optional(),
  badge: z.string().optional(), // badge key (preset or custom)
  lowStock: z.coerce.boolean().optional(), // admin: only low/out-of-stock
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(24),
});

const optionSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  sublabel: z.string().optional().default(""),
  priceDelta: z.number().default(0),
  tag: z.string().optional().default(""),
  tagStyle: z.enum(["green", "yellow", "blue", "red"]).optional().default("green"),
  image: z.string().url().or(z.literal("")).optional().default(""),
  images: z.array(z.string().url()).optional().default([]),
});

const optionGroupSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["swatch", "list", "dropdown"]).default("list"),
  required: z.boolean().default(true),
  options: z.array(optionSchema).min(1),
});

const variantSchema = z
  .object({
    combo: z.record(z.string()), // groupKey -> optionValue
    sku: z.string().optional().default(""),
    price: z.number().min(0),
    oldPrice: z.number().min(0).optional(),
    stock: z.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
  })
  // Old (strikethrough) price must be higher than the selling price.
  .refine((v) => v.oldPrice == null || v.oldPrice >= v.price, {
    message: "Old price must be greater than or equal to the price",
    path: ["oldPrice"],
  });

const hexColor = z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, "Invalid hex color");
const badgeSchema = z.object({
  key: z.string().optional().default(""),
  type: z.string().optional().default(""), // legacy alias
  label: z.string().min(1),
  color: hexColor.optional().default("#1a56db"),
  textColor: hexColor.optional().default("#ffffff"),
});

export const upsertProductSchema = z.object({
  name: z.string().min(2).max(120),
  category: objectId, // category id
  subcategory: z.string().optional().default(""), // subcategory slug within the category
  description: z.string().optional().default(""),
  details: z.array(z.string()).default([]),
  oldPrice: z.number().min(0).optional(),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().min(0).optional(),
  images: z.array(z.string().url()).default([]),
  badges: z.array(badgeSchema).default([]),
  optionGroups: z.array(optionGroupSchema).default([]),
  variants: z.array(variantSchema).default([]),
  lowStockThreshold: z.number().int().min(0).nullable().optional(),
  isActive: z.boolean().default(true),
});

// Adjust stock for a single variant: set absolute or apply a +/- delta.
export const stockAdjustSchema = z
  .object({
    variantId: z.string().min(1),
    set: z.number().int().min(0).optional(),
    delta: z.number().int().optional(),
  })
  .refine((d) => d.set !== undefined || d.delta !== undefined, {
    message: "Provide either `set` or `delta`",
  });
