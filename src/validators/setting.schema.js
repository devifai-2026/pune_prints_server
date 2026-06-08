import { z } from "zod";

// A setting value can be a string (rich text), number, boolean, or object.
const settingValue = z.union([z.string(), z.number(), z.boolean(), z.record(z.any())]);

export const upsertSettingSchema = z.object({
  label: z.string().optional(),
  value: settingValue,
});

// Bulk update: { key: value, ... }
export const bulkSettingsSchema = z.record(settingValue);

export const settingKeyParamSchema = z.object({
  key: z.string().min(1).max(80).regex(/^[a-z0-9_]+$/, "key must be snake_case"),
});
