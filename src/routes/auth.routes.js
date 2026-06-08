import { Router } from "express";
import * as ctrl from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.js";
import { authLimiter } from "../middlewares/rateLimit.js";
import { requireAuth } from "../middlewares/auth.js";
import {
  registerSchema,
  loginSchema,
  requestOtpSchema,
  verifyOtpSchema,
  phoneLookupSchema,
} from "../validators/auth.schema.js";

const router = Router();

router.post("/register", authLimiter, validate({ body: registerSchema }), ctrl.register);
router.post("/login", authLimiter, validate({ body: loginSchema }), ctrl.login);
// Storefront phone auth (mock OTP).
router.post("/otp/lookup", authLimiter, validate({ body: phoneLookupSchema }), ctrl.lookupPhone);
router.post("/otp/request", authLimiter, validate({ body: requestOtpSchema }), ctrl.requestOtp);
router.post("/otp/verify", authLimiter, validate({ body: verifyOtpSchema }), ctrl.verifyOtp);
router.post("/refresh", ctrl.refresh);
router.post("/logout", ctrl.logout);
router.get("/me", requireAuth, ctrl.me);

export default router;
