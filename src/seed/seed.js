// Idempotent seed: safe to re-run, won't duplicate slugs.
// Run: npm run seed

import "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import logger from "../config/logger.js";
import Product from "../models/Product.js";
import Template from "../models/Template.js";
import User from "../models/User.js";

const PRODUCTS = [
  { name: "Standard Visiting Cards", slug: "standard-visiting-cards", category: "Visiting Cards", basePrice: 149, oldPrice: 299, rating: 4.7, reviewCount: 4823, description: "350gsm · Premium matte · Double-sided" },
  { name: "Spot UV Visiting Cards", slug: "spot-uv-visiting-cards", category: "Visiting Cards", basePrice: 299, oldPrice: 499, rating: 4.8, reviewCount: 1247, description: "Premium gloss highlights · 400gsm" },
  { name: "A5 Flyers", slug: "a5-flyers", category: "Flyers", basePrice: 499, oldPrice: 699, rating: 4.6, reviewCount: 2341, description: "150gsm · Vivid color print" },
  { name: "Tri-fold Brochures", slug: "tri-fold-brochures", category: "Brochures", basePrice: 799, oldPrice: 1099, rating: 4.7, reviewCount: 892, description: "6-panel · 170gsm" },
  { name: "Roll-up Banners", slug: "roll-up-banners", category: "Banners", basePrice: 1299, oldPrice: 1899, rating: 4.9, reviewCount: 1102, description: "Premium vinyl · Carry case included" },
  { name: "Personalised Mugs", slug: "personalised-mugs", category: "Mugs", basePrice: 249, oldPrice: 399, rating: 4.6, reviewCount: 1532, description: "Ceramic · Microwave safe · Full wrap" },
  { name: "Vinyl Stickers", slug: "vinyl-stickers", category: "Stickers", basePrice: 99, oldPrice: 149, rating: 4.7, reviewCount: 3421, description: "Waterproof · Cut-to-shape" },
  { name: "Letterheads A4", slug: "letterheads-a4", category: "Stationery", basePrice: 199, oldPrice: 299, rating: 4.5, reviewCount: 723, description: "120gsm bond · Executive finish" },
];

const TEMPLATES = [
  {
    name: "Classic Blue", slug: "classic-blue", category: "Professional", bg: "#ffffff",
    layers: [
      { type: "shape", shape: "rect", x: 0, y: 0, w: 515, h: 8, fill: "#1a56db" },
      { type: "shape", shape: "rect", x: 0, y: 293, w: 515, h: 8, fill: "#1a56db" },
      { type: "text", x: 32, y: 70, w: 360, h: 36, text: "YOUR NAME", fontSize: 26, color: "#1a56db", align: "left", bold: true, italic: false, underline: false },
      { type: "text", x: 32, y: 108, w: 360, h: 22, text: "JOB TITLE · COMPANY", fontSize: 11, color: "#6b6b6b", align: "left", bold: false, italic: false, underline: false },
      { type: "text", x: 32, y: 200, w: 220, h: 18, text: "+91 98765 43210", fontSize: 11, color: "#333333", align: "left", bold: false, italic: false, underline: false },
      { type: "text", x: 32, y: 220, w: 240, h: 18, text: "name@company.com", fontSize: 11, color: "#333333", align: "left", bold: false, italic: false, underline: false },
    ],
  },
  {
    name: "Bold Black", slug: "bold-black", category: "Modern", bg: "#0a0a0a",
    layers: [
      { type: "text", x: 32, y: 60, w: 360, h: 32, text: "YOUR NAME", fontSize: 24, color: "#ffd000", align: "left", bold: true, italic: false, underline: false },
      { type: "shape", shape: "line", x: 32, y: 100, w: 60, h: 4, fill: "#ffd000" },
      { type: "text", x: 32, y: 116, w: 360, h: 20, text: "Job Title", fontSize: 12, color: "#ffffff", align: "left", bold: false, italic: false, underline: false },
      { type: "text", x: 32, y: 210, w: 360, h: 16, text: "+91 98765 43210", fontSize: 10, color: "#bbbbbb", align: "left", bold: false, italic: false, underline: false },
      { type: "text", x: 32, y: 228, w: 360, h: 16, text: "hello@brand.com", fontSize: 10, color: "#bbbbbb", align: "left", bold: false, italic: false, underline: false },
    ],
  },
  {
    name: "Minimal Centered", slug: "minimal-centered", category: "Minimal", bg: "#fafafa",
    layers: [
      { type: "text", x: 32, y: 100, w: 450, h: 40, text: "Your Name", fontSize: 30, color: "#111111", align: "center", bold: true, italic: false, underline: false },
      { type: "shape", shape: "line", x: 215, y: 152, w: 80, h: 2, fill: "#111111" },
      { type: "text", x: 32, y: 164, w: 450, h: 20, text: "JOB TITLE", fontSize: 11, color: "#6b6b6b", align: "center", bold: false, italic: false, underline: false },
      { type: "text", x: 32, y: 230, w: 450, h: 18, text: "+91 98765 43210  ·  name@company.com", fontSize: 11, color: "#333333", align: "center", bold: false, italic: false, underline: false },
    ],
  },
];

async function run() {
  await connectDB();

  // Demo customer + admin so login works out of the box.
  for (const u of [
    { email: "demo@puneprints.com", name: "Demo Customer", role: "customer", password: "demo1234" },
    { email: "admin@puneprints.com", name: "Pune Prints Admin", role: "admin", password: "admin1234" },
  ]) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const passwordHash = await User.hashPassword(u.password);
      await User.create({ email: u.email, name: u.name, role: u.role, passwordHash });
      logger.info(`[seed] user created ${u.email} / ${u.password}`);
    }
  }

  for (const p of PRODUCTS) {
    await Product.updateOne({ slug: p.slug }, { $setOnInsert: p }, { upsert: true });
  }
  logger.info(`[seed] products: ${PRODUCTS.length}`);

  for (const t of TEMPLATES) {
    await Template.updateOne({ slug: t.slug }, { $setOnInsert: t }, { upsert: true });
  }
  logger.info(`[seed] templates: ${TEMPLATES.length}`);

  await disconnectDB();
  logger.info("[seed] done");
}

run().catch((err) => {
  logger.fatal({ err }, "[seed] failed");
  process.exit(1);
});
