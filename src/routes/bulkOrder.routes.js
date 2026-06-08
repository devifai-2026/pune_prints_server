import { Router } from "express";
import * as ctrl from "../controllers/bulkOrder.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  createBulkOrderSchema,
  listBulkOrdersQuerySchema,
  updateStatusSchema,
  idParamSchema,
} from "../validators/bulkOrder.schema.js";

const router = Router();

router.post("/", validate({ body: createBulkOrderSchema }), ctrl.submit);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: listBulkOrdersQuerySchema }), ctrl.adminList);
adminRouter.patch("/:id/status", validate({ params: idParamSchema, body: updateStatusSchema }), ctrl.setStatus);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.remove);
