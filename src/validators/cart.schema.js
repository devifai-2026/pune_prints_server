import { z } from "zod";

export const addItemSchema = z.object({
  product: z.string().regex(/^[a-f\d]{24}$/i),
  variant: z.string().optional(),
  // Structured option breakdown for a richer cart line.
  options: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  unitPrice: z.number().min(0),
  qty: z.number().int().min(1).max(999).default(1),
  designSnapshot: z.any().optional(),
});

export const updateItemSchema = z.object({
  qty: z.number().int().min(1).max(999),
});

export const checkoutSchema = z.object({
  address: z.object({
    name: z.string().min(2),
    line1: z.string().min(2),
    line2: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().min(4),
    phone: z.string().min(8),
  }),
  promoCode: z.string().optional(),
  deliveryFee: z.number().min(0).default(0),
});
