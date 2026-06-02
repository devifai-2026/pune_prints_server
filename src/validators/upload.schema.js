import { z } from "zod";

// Accept either pure base64 or a data: URL — controller normalises before service.
const base64ish = z
  .string()
  .min(50, "image too small to be valid")
  .max(32 * 1024 * 1024, "image too large");

export const uploadSchema = z.object({
  image: base64ish,
  name: z.string().max(120).optional(),
  expiration: z.number().int().min(60).max(15552000).optional(),
});
