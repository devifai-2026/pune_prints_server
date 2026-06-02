// Promote an existing user to admin. Admin role is never assignable via the
// public API — this CLI is the only path.
//
//   npm run seed:admin -- --email=you@example.com

import "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import logger from "../config/logger.js";
import User from "../models/User.js";

const arg = process.argv.find((a) => a.startsWith("--email="));
const email = arg?.slice("--email=".length);

if (!email) {
  console.error("Usage: npm run seed:admin -- --email=you@example.com");
  process.exit(1);
}

async function run() {
  await connectDB();
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role: "admin" },
    { new: true }
  );
  if (!user) {
    logger.error(`No user with email ${email}`);
    process.exit(1);
  }
  logger.info(`[promote] ${user.email} is now admin`);
  await disconnectDB();
}

run().catch((err) => {
  logger.fatal({ err }, "[promote] failed");
  process.exit(1);
});
