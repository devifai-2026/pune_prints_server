import { Router } from "express";
import * as ctrl from "../controllers/address.controller.js";
import validate from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import {
  createAddressSchema,
  updateAddressSchema,
  addressIdParamSchema,
} from "../validators/address.schema.js";

// Personal address book — every route requires a signed-in user.
const router = Router();
router.use(requireAuth);

router.get("/", ctrl.list);
router.post("/", validate({ body: createAddressSchema }), ctrl.create);
router.put("/:id", validate({ params: addressIdParamSchema, body: updateAddressSchema }), ctrl.update);
router.patch("/:id/default", validate({ params: addressIdParamSchema }), ctrl.setDefault);
router.delete("/:id", validate({ params: addressIdParamSchema }), ctrl.remove);

export default router;
