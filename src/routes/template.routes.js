import { Router } from "express";
import * as ctrl from "../controllers/template.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  createTemplateSchema, updateTemplateSchema,
  listQuerySchema, idParamSchema,
} from "../validators/template.schema.js";
import { z } from "zod";

const router = Router();

// --- Public ---
router.get("/", validate({ query: listQuerySchema }), ctrl.listPublic);
router.get("/:idOrSlug", validate({ params: z.object({ idOrSlug: z.string().min(1) }) }), ctrl.getBySlugOrId);

export default router;

// --- Admin sub-router exported separately for /admin/templates mounting ---
export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: listQuerySchema }), ctrl.listAdmin);
adminRouter.post("/", validate({ body: createTemplateSchema }), ctrl.createAdmin);
adminRouter.patch("/:id", validate({ params: idParamSchema, body: updateTemplateSchema }), ctrl.updateAdmin);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.deleteAdmin);
adminRouter.post("/:id/publish", validate({ params: idParamSchema }), ctrl.publishAdmin);
adminRouter.post("/:id/unpublish", validate({ params: idParamSchema }), ctrl.unpublishAdmin);
