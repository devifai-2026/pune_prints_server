import { Router } from "express";
import * as ctrl from "../controllers/contact.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  createContactSchema,
  listContactQuerySchema,
  updateContactStatusSchema,
  idParamSchema,
} from "../validators/contact.schema.js";

const router = Router();

router.post("/", validate({ body: createContactSchema }), ctrl.submit);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: listContactQuerySchema }), ctrl.adminList);
adminRouter.patch("/:id/status", validate({ params: idParamSchema, body: updateContactStatusSchema }), ctrl.setStatus);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.remove);
