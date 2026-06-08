// Vercel serverless entry. Unlike src/server.js (which calls server.listen for
// a long-running process), serverless platforms invoke an exported handler per
// request. We reuse the Express app and a cached Mongo connection across warm
// invocations. Socket.IO is intentionally NOT initialised here — serverless
// functions can't hold persistent websocket connections.
//
// IMPORTANT: app/config are imported LAZILY inside the handler so that any
// import-time throw (e.g. missing env vars in config/env.js) becomes a readable
// 500 instead of an opaque FUNCTION_INVOCATION_FAILED crash.

let appPromise = null;

async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const [{ default: app }, { connectDB }] = await Promise.all([
        import("../src/app.js"),
        import("../src/config/db.js"),
      ]);
      return { app, connectDB };
    })().catch((err) => {
      appPromise = null; // allow retry on next request
      throw err;
    });
  }
  return appPromise;
}

export default async function handler(req, res) {
  try {
    const { app, connectDB } = await getApp();
    await connectDB(); // cached: connects on cold start, reused when warm
    return app(req, res);
  } catch (err) {
    console.error("[serverless] handler error:", err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        ok: false,
        error: {
          code: "BOOT_ERROR",
          message: err?.message || "Server failed to start",
        },
      })
    );
  }
}
