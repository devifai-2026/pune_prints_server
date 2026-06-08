import { Router } from "express";
import * as ctrl from "../controllers/careers.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  upsertJobSchema,
  createApplicationSchema,
  listApplicationsQuerySchema,
  updateApplicationStatusSchema,
  idParamSchema,
} from "../validators/careers.schema.js";

const router = Router();

// Public: open jobs + submit an application.
router.get("/jobs", ctrl.publicJobs);
router.post("/applications", validate({ body: createApplicationSchema }), ctrl.apply);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
// Jobs
adminRouter.get("/jobs", ctrl.adminJobs);
adminRouter.post("/jobs", validate({ body: upsertJobSchema }), ctrl.createJob);
adminRouter.patch("/jobs/:id", validate({ params: idParamSchema, body: upsertJobSchema.partial() }), ctrl.updateJob);
adminRouter.delete("/jobs/:id", validate({ params: idParamSchema }), ctrl.removeJob);
// Applications
adminRouter.get("/applications", validate({ query: listApplicationsQuerySchema }), ctrl.adminApplications);
adminRouter.patch("/applications/:id/status", validate({ params: idParamSchema, body: updateApplicationStatusSchema }), ctrl.setApplicationStatus);
adminRouter.delete("/applications/:id", validate({ params: idParamSchema }), ctrl.removeApplication);
