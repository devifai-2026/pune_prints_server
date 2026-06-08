import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/category.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  categoryListQuerySchema,
  createCategorySchema,
  updateCategorySchema,
  idParamSchema,
} from "../validators/category.schema.js";

const router = Router();

router.get("/", ctrl.listPublic);
router.get("/:idOrSlug", validate({ params: z.object({ idOrSlug: z.string().min(1) }) }), ctrl.detail);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: categoryListQuerySchema }), ctrl.adminList);
adminRouter.post("/", validate({ body: createCategorySchema }), ctrl.create);
adminRouter.patch("/:id", validate({ params: idParamSchema, body: updateCategorySchema }), ctrl.update);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.remove);
