import { Router } from "express";
import * as ctrl from "../controllers/setting.controller.js";
import validate from "../middlewares/validate.js";
import { requireAdmin } from "../middlewares/auth.js";
import {
  upsertSettingSchema,
  bulkSettingsSchema,
  settingKeyParamSchema,
} from "../validators/setting.schema.js";

const router = Router();

// Public: storefront reads the global content map.
router.get("/", ctrl.publicMap);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", ctrl.adminList);
adminRouter.put("/", validate({ body: bulkSettingsSchema }), ctrl.bulkUpsert);
adminRouter.put("/:key", validate({ params: settingKeyParamSchema, body: upsertSettingSchema }), ctrl.upsert);
