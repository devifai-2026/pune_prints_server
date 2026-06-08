// Loads .env.{NODE_ENV} via dotenv-flow, validates required keys, exports a frozen config object.
// Fail fast on misconfiguration — never silently fall back in prod.

import dotenvFlow from "dotenv-flow";
import { z } from "zod";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

dotenvFlow.config({
  path: join(__dirname, "..", ".."),
  node_env: process.env.NODE_ENV || "development",
  silent: true,
});

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET must be ≥16 chars"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be ≥16 chars"),
  JWT_ACCESS_TTL: z.string().default("15m"),
  JWT_REFRESH_TTL: z.string().default("30d"),
  CORS_ORIGINS: z.string().default(""),
  // Public storefront origin, used to build shareable product links.
  STOREFRONT_URL: z.string().default("http://localhost:3000"),
  COOKIE_DOMAIN: z.string().optional().default(""),
  COOKIE_SAMESITE: z.enum(["lax", "strict", "none"]).default("lax"),
  COOKIE_SECURE: z.coerce.boolean().default(false),
  IMGBB_API_KEY: z.string().min(1, "IMGBB_API_KEY is required for image uploads"),
  IMGBB_DEFAULT_EXPIRATION: z.coerce.number().int().min(0).default(0),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const fieldErrors = parsed.error.flatten().fieldErrors;
  console.error("[env] Invalid configuration:", fieldErrors);
  const missing = Object.keys(fieldErrors).join(", ");
  // On a long-running server (PORT-bound) we still want fail-fast. On
  // serverless, process.exit produces an opaque FUNCTION_INVOCATION_FAILED,
  // so throw instead — the request handler turns it into a readable 500.
  const msg = `Invalid environment configuration. Check these vars: ${missing}`;
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    throw new Error(msg);
  }
  console.error(`[env] ${msg}`);
  process.exit(1);
}

const env = parsed.data;
const config = Object.freeze({
  env: env.NODE_ENV,
  isProd: env.NODE_ENV === "production",
  isDev: env.NODE_ENV === "development",
  port: env.PORT,
  mongo: { uri: env.MONGO_URI },
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtl: env.JWT_ACCESS_TTL,
    refreshTtl: env.JWT_REFRESH_TTL,
  },
  cors: {
    origins: env.CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean),
  },
  storefrontUrl: env.STOREFRONT_URL.replace(/\/$/, ""),
  cookies: {
    domain: env.COOKIE_DOMAIN || undefined,
    sameSite: env.COOKIE_SAMESITE,
    secure: env.COOKIE_SECURE,
  },
  imgbb: {
    apiKey: env.IMGBB_API_KEY,
    defaultExpiration: env.IMGBB_DEFAULT_EXPIRATION,
  },
  log: { level: env.LOG_LEVEL },
});

export default config;
