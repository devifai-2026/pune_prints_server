import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";
import config from "../config/env.js";
import { ZodError } from "zod";

// 404 fallthrough — mounted last so anything unmatched hits this first.
export function notFound(req, res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

// Central error middleware. Must have arity 4.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Zod validation slip-ups that escaped the validate middleware.
  if (err instanceof ZodError) {
    return res.status(400).json({
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid request", details: err.flatten() },
    });
  }

  // Mongoose validation
  if (err?.name === "ValidationError") {
    return res.status(422).json({
      ok: false,
      error: {
        code: "MONGOOSE_VALIDATION",
        message: err.message,
        details: Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message])),
      },
    });
  }

  // Mongoose duplicate key
  if (err?.code === 11000) {
    return res.status(409).json({
      ok: false,
      error: { code: "DUPLICATE", message: "Resource already exists", details: err.keyValue },
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      ok: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  // Anything else is unexpected — log full stack, hide internals from client.
  logger.error({ err, path: req.originalUrl, method: req.method }, "[error] unhandled");
  // Only ever expose a stack when explicitly NOT in production (defensive: the
  // platform may leave NODE_ENV unset).
  const exposeStack = config.isDev && process.env.NODE_ENV !== "production";
  return res.status(500).json({
    ok: false,
    error: {
      code: "INTERNAL",
      message: "Internal server error",
      ...(exposeStack ? { stack: err.stack } : {}),
    },
  });
}
