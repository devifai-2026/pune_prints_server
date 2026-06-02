import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/cart.controller.js";
import validate from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { addItemSchema, updateItemSchema } from "../validators/cart.schema.js";

const router = Router();

router.use(requireAuth);

router.get("/", ctrl.get);
router.post("/items", validate({ body: addItemSchema }), ctrl.addItem);
router.patch("/items/:itemId",
  validate({ params: z.object({ itemId: z.string().regex(/^[a-f\d]{24}$/i) }), body: updateItemSchema }),
  ctrl.updateItem
);
router.delete("/items/:itemId",
  validate({ params: z.object({ itemId: z.string().regex(/^[a-f\d]{24}$/i) }) }),
  ctrl.removeItem
);
router.delete("/", ctrl.clear);

export default router;
