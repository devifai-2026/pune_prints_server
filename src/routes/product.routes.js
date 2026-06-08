import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/product.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  productListQuerySchema,
  upsertProductSchema,
  stockAdjustSchema,
} from "../validators/product.schema.js";
import { idParamSchema } from "../validators/template.schema.js";

const router = Router();

router.get("/", validate({ query: productListQuerySchema }), ctrl.list);
router.get("/:slug", validate({ params: z.object({ slug: z.string().min(1) }) }), ctrl.detail);
// Public share — increments shareCount, returns the canonical link.
router.post("/:slug/share", validate({ params: z.object({ slug: z.string().min(1) }) }), ctrl.share);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: productListQuerySchema }), ctrl.adminList);
adminRouter.get("/low-stock", ctrl.lowStock);
adminRouter.post("/", validate({ body: upsertProductSchema }), ctrl.create);
adminRouter.patch("/:id", validate({ params: idParamSchema, body: upsertProductSchema.partial() }), ctrl.update);
adminRouter.patch("/:id/stock", validate({ params: idParamSchema, body: stockAdjustSchema }), ctrl.adjustStock);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.remove);
