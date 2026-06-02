import { z } from "zod";

const layerCommon = {
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
};

const textLayer = z.object({
  type: z.literal("text"),
  ...layerCommon,
  text: z.string().default(""),
  fontSize: z.number().default(14),
  color: z.string().default("#111111"),
  align: z.enum(["left", "center", "right"]).default("left"),
  bold: z.boolean().default(false),
  italic: z.boolean().default(false),
  underline: z.boolean().default(false),
});

const shapeLayer = z.object({
  type: z.literal("shape"),
  ...layerCommon,
  shape: z.enum(["rect", "circle", "triangle", "line", "star", "heart"]),
  fill: z.string().default("#000000"),
});

const imageLayer = z.object({
  type: z.literal("image"),
  ...layerCommon,
  src: z.string().url(),
});

const layerSchema = z.discriminatedUnion("type", [textLayer, shapeLayer, imageLayer]);

export const createTemplateSchema = z.object({
  name: z.string().min(2).max(80),
  category: z.enum(["Professional", "Modern", "Minimal", "Creative", "Premium"]).default("Professional"),
  productType: z.string().default("visiting-cards"),
  bg: z.string().default("#ffffff"),
  layers: z.array(layerSchema).default([]),
  thumbnailUrl: z.string().url().optional(),
  isPublished: z.boolean().default(true),
});

export const updateTemplateSchema = createTemplateSchema.partial();

export const listQuerySchema = z.object({
  category: z.string().optional(),
  productType: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
  includeDrafts: z.coerce.boolean().default(false),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid id"),
});
