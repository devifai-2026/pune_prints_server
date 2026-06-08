import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/wishlist.controller.js";
import validate from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";

const productIdParam = z.object({
  productId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product id"),
});

// Personal wishlist — all routes require a signed-in user.
const router = Router();
router.use(requireAuth);

router.get("/", ctrl.list); // full product cards
router.get("/ids", ctrl.ids); // saved product ids only
router.post("/:productId", validate({ params: productIdParam }), ctrl.add);
router.put("/:productId/toggle", validate({ params: productIdParam }), ctrl.toggle);
router.delete("/:productId", validate({ params: productIdParam }), ctrl.remove);

export default router;
