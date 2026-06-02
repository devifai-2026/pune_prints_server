import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/product.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import { productListQuerySchema, upsertProductSchema } from "../validators/product.schema.js";
import { idParamSchema } from "../validators/template.schema.js";

const router = Router();

router.get("/", validate({ query: productListQuerySchema }), ctrl.list);
router.get("/:slug", validate({ params: z.object({ slug: z.string().min(1) }) }), ctrl.detail);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: productListQuerySchema }), ctrl.adminList);
adminRouter.post("/", validate({ body: upsertProductSchema }), ctrl.create);
adminRouter.patch("/:id", validate({ params: idParamSchema, body: upsertProductSchema.partial() }), ctrl.update);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.remove);
