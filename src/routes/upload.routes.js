import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as ctrl from "../controllers/upload.controller.js";
import validate from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { uploadSchema } from "../validators/upload.schema.js";

const router = Router();

// Tighter limiter — uploads are expensive on the third-party side.
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

// Auth-gated so anonymous traffic can't drain the ImgBB key.
router.post("/", requireAuth, uploadLimiter, validate({ body: uploadSchema }), ctrl.upload);

export default router;
