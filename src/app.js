import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import config from "./config/env.js";
import logger from "./config/logger.js";
import v1 from "./routes/index.js";
import { attachUserIfPresent } from "./middlewares/auth.js";
import { globalLimiter } from "./middlewares/rateLimit.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// Trust the first proxy (so req.ip is the client's, not the LB's).
app.set("trust proxy", 1);

app.use(helmet());
app.use(compression());
app.use(express.json({ limit: "35mb" }));   // base64 uploads need headroom
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// CORS — explicit allowlist + any *.vercel.app deployment (so preview/prod
// frontend URLs work without re-listing each one). Credentials on (refresh
// cookie needs them). A disallowed origin is denied WITHOUT throwing, so it
// never turns into a 500 — the browser just sees no CORS headers.
const isAllowedOrigin = (origin) => {
  if (config.cors.origins.includes(origin)) return true;
  try {
    const host = new URL(origin).hostname;
    if (host === "localhost" || host === "127.0.0.1") return true;
    if (host.endsWith(".vercel.app")) return true;   // preview + prod frontends
  } catch { /* malformed origin */ }
  return false;
};

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);          // server-to-server / curl
    // Always resolve true/false (never an Error) → no 500 on disallowed origin.
    cb(null, isAllowedOrigin(origin));
  },
  credentials: true,
  exposedHeaders: ["X-Request-Id"],
}));

// Request logging — dev: pretty colored, prod: structured JSON via pino.
if (config.isDev) {
  app.use(morgan("dev"));
} else {
  app.use((req, _res, next) => {
    req.log = logger.child({ reqId: req.headers["x-request-id"] });
    next();
  });
}

app.use(globalLimiter);
app.use(attachUserIfPresent);

// All API surface lives here.
app.use("/api/v1", v1);

// 404 + central error handler — always last.
app.use(notFound);
app.use(errorHandler);

export default app;
