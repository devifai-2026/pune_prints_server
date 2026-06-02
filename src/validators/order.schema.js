import { z } from "zod";
import { ORDER_STATUSES } from "../models/Order.js";

export const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().max(280).optional(),
});

export const listOrdersQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
