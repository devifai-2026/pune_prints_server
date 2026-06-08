// Vercel serverless entry. Unlike src/server.js (which calls server.listen for
// a long-running process), serverless platforms invoke an exported handler per
// request. We reuse the Express app and a cached Mongo connection across warm
// invocations. Socket.IO is intentionally NOT initialised here — serverless
// functions can't hold persistent websocket connections.
import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

export default async function handler(req, res) {
  try {
    await connectDB(); // cached: connects on cold start, reused when warm
  } catch (err) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: false, error: { code: "DB_UNAVAILABLE", message: "Database connection failed" } }));
    return;
  }
  // Hand the request to the Express app.
  return app(req, res);
}
