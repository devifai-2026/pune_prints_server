// All HTTP routes are mounted here under /api/v1.
// Adding /api/v2 later means a parallel v2/ folder + another `app.use` line.

import { Router } from "express";

import authRoutes from "./auth.routes.js";
import uploadRoutes from "./upload.routes.js";
import templateRoutes, { adminRouter as adminTemplates } from "./template.routes.js";
import productRoutes, { adminRouter as adminProducts } from "./product.routes.js";
import categoryRoutes, { adminRouter as adminCategories } from "./category.routes.js";
import settingRoutes, { adminRouter as adminSettings } from "./setting.routes.js";
import designRequestRoutes, { adminRouter as adminDesignRequests } from "./designRequest.routes.js";
import bulkOrderRoutes, { adminRouter as adminBulkOrders } from "./bulkOrder.routes.js";
import careersRoutes, { adminRouter as adminCareers } from "./careers.routes.js";
import contactRoutes, { adminRouter as adminContact } from "./contact.routes.js";
import cartRoutes from "./cart.routes.js";
import orderRoutes, { adminRouter as adminOrders } from "./order.routes.js";
import addressRoutes from "./address.routes.js";
import wishlistRoutes from "./wishlist.routes.js";

const v1 = Router();

// Health — useful for uptime checks, never auth-gate this.
v1.get("/health", (_req, res) => {
  res.json({ ok: true, data: { service: "pune-prints-api", version: "v1", uptime: process.uptime() } });
});

// --- public + auth-gated user routes ---
v1.use("/auth", authRoutes);
v1.use("/uploads", uploadRoutes);
v1.use("/templates", templateRoutes);
v1.use("/products", productRoutes);
v1.use("/categories", categoryRoutes);
v1.use("/settings", settingRoutes);
v1.use("/design-requests", designRequestRoutes);
v1.use("/bulk-orders", bulkOrderRoutes);
v1.use("/careers", careersRoutes);
v1.use("/contact", contactRoutes);
v1.use("/cart", cartRoutes);
v1.use("/orders", orderRoutes);
v1.use("/addresses", addressRoutes);
v1.use("/wishlist", wishlistRoutes);

// --- admin routes ---
v1.use("/admin/templates", adminTemplates);
v1.use("/admin/products", adminProducts);
v1.use("/admin/categories", adminCategories);
v1.use("/admin/settings", adminSettings);
v1.use("/admin/design-requests", adminDesignRequests);
v1.use("/admin/bulk-orders", adminBulkOrders);
v1.use("/admin/careers", adminCareers);
v1.use("/admin/contact", adminContact);
v1.use("/admin/orders", adminOrders);

export default v1;
