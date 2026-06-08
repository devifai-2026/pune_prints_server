import { Router } from "express";
import * as ctrl from "../controllers/order.controller.js";
import validate from "../middlewares/validate.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";
import { checkoutSchema } from "../validators/cart.schema.js";
import { listOrdersQuerySchema, updateStatusSchema } from "../validators/order.schema.js";
import { idParamSchema } from "../validators/template.schema.js";

const router = Router();

// Public: look up an order's status by its order number (no auth).
router.get("/status/:orderNumber", ctrl.publicStatus);

router.use(requireAuth);

router.post("/checkout", validate({ body: checkoutSchema }), ctrl.checkout);
router.get("/", validate({ query: listOrdersQuerySchema }), ctrl.myOrders);
router.get("/:id", validate({ params: idParamSchema }), ctrl.myOrderDetail);

export default router;

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", validate({ query: listOrdersQuerySchema }), ctrl.adminList);
adminRouter.patch("/:id/status",
  validate({ params: idParamSchema, body: updateStatusSchema }),
  ctrl.adminSetStatus
);
