import { Router } from "express";
import * as ctrl from "../controllers/designRequest.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  createDesignRequestSchema,
  listDesignRequestsQuerySchema,
  updateStatusSchema,
  idParamSchema,
} from "../validators/designRequest.schema.js";

const router = Router();

// Public: anyone can submit a hire-a-designer enquiry.
router.post("/", validate({ body: createDesignRequestSchema }), ctrl.submit);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: listDesignRequestsQuerySchema }), ctrl.adminList);
adminRouter.patch("/:id/status", validate({ params: idParamSchema, body: updateStatusSchema }), ctrl.setStatus);
adminRouter.delete("/:id", validate({ params: idParamSchema }), ctrl.remove);
