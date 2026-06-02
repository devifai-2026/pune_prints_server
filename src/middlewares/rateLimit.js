import rateLimit from "express-rate-limit";

// Generic global limiter — generous, so it never trips a real user.
export const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, error: { code: "TOO_MANY_REQUESTS", message: "Slow down" } },
});

// Tight limiter for auth endpoints to slow credential stuffing.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { ok: false, error: { code: "TOO_MANY_REQUESTS", message: "Too many attempts, try again later" } },
});
