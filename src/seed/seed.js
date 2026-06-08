// Idempotent seed: safe to re-run, won't duplicate slugs.
// Seeds the fixed navbar categories, global content settings, demo users,
// sample products (with option groups + a variant matrix), and templates.
// Run: npm run seed

import "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import logger from "../config/logger.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Setting from "../models/Setting.js";
import Template from "../models/Template.js";
import { DEFAULT_HOME_CONTENT } from "./homeContent.js";
import { DEFAULT_SITE_PAGES } from "./sitePages.js";
import { DEFAULT_BADGE_LIBRARY } from "./badgeLibrary.js";
import { DEFAULT_LOGIN_CONTENT } from "./loginContent.js";
import User from "../models/User.js";

// ── Fixed navbar taxonomy ──────────────────────────────────────────────────
const CATEGORIES = [
  { name: "Visiting Cards", slug: "visiting-cards", order: 1 },
  { name: "Stationery & Letterheads", slug: "stationery-letterheads", order: 2 },
  { name: "Signs, Posters & Marketing", slug: "signs-posters-marketing", order: 3 },
  { name: "Labels, Stickers & Packaging", slug: "labels-stickers-packaging", order: 4 },
  { name: "Clothing & Caps", slug: "clothing-caps", order: 5 },
  { name: "Mugs, Albums & Gifts", slug: "mugs-albums-gifts", order: 6 },
];

// Default subcategories per category (mirrors the storefront navbar mega-menu).
const SUBCATEGORIES = {
  "visiting-cards": ["Standard Cards", "Square Cards", "Round Corner Cards", "Spot UV Cards", "Foil Cards", "QR Code Cards"],
  "stationery-letterheads": ["Letterheads", "Billbooks", "Envelopes", "Invoice Books", "Custom Pens", "ID Cards & Lanyards"],
  "signs-posters-marketing": ["Flyers", "Brochures", "Posters", "Banners", "Standees", "Foam Boards"],
  "labels-stickers-packaging": ["Sheet Stickers", "Die-cut Stickers", "Transparent Stickers", "Custom Paper Bags", "Hang Tags"],
  "clothing-caps": ["T-Shirts", "Polo T-Shirts", "Hoodies", "Embroidered Caps", "Printed Caps", "Bags"],
  "mugs-albums-gifts": ["Mugs", "Color Changing Mugs", "Photo Albums", "Drinkware", "Calendars", "Gift Hampers"],
};

const slugifyStr = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const SETTINGS = [
  {
    key: "design_file_requirements",
    label: "Design & file requirements",
    value:
      "Upload print-ready PDF, PNG or JPG at 300 DPI in CMYK.\nKeep critical text 3mm inside the trim line.\nInclude 2mm bleed on all sides.\nMaximum file size 32MB per upload.",
  },
  {
    key: "shipping_returns",
    label: "Shipping & returns",
    value:
      "Free delivery on orders above ₹500. Express delivery in 2–3 business days.\n30-day satisfaction guarantee — we reprint or refund if you're not happy.\nReturns accepted on unused, non-personalised items within 30 days.",
  },
  { key: "default_low_stock_threshold", label: "Default low-stock threshold", value: 10 },
  { key: "home_content", label: "Home page content", value: DEFAULT_HOME_CONTENT },
  { key: "site_pages", label: "Info pages content", value: DEFAULT_SITE_PAGES },
  { key: "badge_library", label: "Badge library", value: DEFAULT_BADGE_LIBRARY },
  { key: "login_content", label: "Login page content", value: DEFAULT_LOGIN_CONTENT },
];

// Resolve a badge key to the full library badge ({ key, label, color, textColor }).
const badge = (key) => {
  const b = DEFAULT_BADGE_LIBRARY.find((x) => x.key === key);
  return b ? { ...b, type: b.key } : { key, type: key, label: key, color: "#1a56db", textColor: "#ffffff" };
};

// Build the full price+stock matrix for a set of option groups.
function buildVariants(groups, priceFor) {
  const keys = groups.map((g) => g.key);
  const optionLists = groups.map((g) => g.options.map((o) => o.value));
  const combos = optionLists.reduce(
    (acc, list) => acc.flatMap((c) => list.map((v) => [...c, v])),
    [[]]
  );
  return combos.map((values) => {
    const combo = {};
    keys.forEach((k, i) => (combo[k] = values[i]));
    const { price, oldPrice, stock } = priceFor(combo);
    return {
      combo,
      sku: keys.map((k) => combo[k]).join("-").toUpperCase(),
      price,
      oldPrice,
      stock,
      isActive: true,
    };
  });
}

function visitingCardProduct(categoryId) {
  const optionGroups = [
    {
      key: "size",
      label: "Size",
      type: "list",
      required: true,
      options: [
        { value: "standard", label: "Standard", sublabel: '3.5" × 2"' },
        { value: "square", label: "Square", sublabel: '2.5" × 2.5"' },
        { value: "slim", label: "Slim", sublabel: '3.5" × 1.75"' },
      ],
    },
    {
      key: "finish",
      label: "Paper & Finish",
      type: "swatch",
      required: true,
      options: [
        { value: "matte", label: "Matte", sublabel: "Premium 350gsm", priceDelta: 0 },
        { value: "glossy", label: "Glossy", sublabel: "Vivid colors", priceDelta: 0 },
        { value: "soft_touch", label: "Soft Touch", sublabel: "Velvet feel", priceDelta: 80 },
        { value: "recycled", label: "Recycled", sublabel: "Eco-friendly", priceDelta: 40 },
      ],
    },
    {
      key: "quantity",
      label: "Quantity",
      type: "list",
      required: true,
      options: [
        { value: "100", label: "100 cards" },
        { value: "250", label: "250 cards", tag: "Save 20%", tagStyle: "green" },
        { value: "500", label: "500 cards", tag: "Most Popular", tagStyle: "yellow" },
        { value: "1000", label: "1000 cards", tag: "Save 40%", tagStyle: "green" },
        { value: "2500", label: "2500 cards", tag: "Save 50%", tagStyle: "green" },
      ],
    },
    {
      key: "cutting",
      label: "Corner Cutting",
      type: "list",
      required: true,
      options: [
        { value: "flat", label: "Flat", sublabel: "Square corners",
          images: ["https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=900&q=80", "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=900&q=80"] },
        { value: "round", label: "Rounded", sublabel: "+₹49", priceDelta: 49,
          images: ["https://images.unsplash.com/photo-1611224885990-ab7363d1f2a9?w=900&q=80", "https://images.unsplash.com/photo-1620315808304-66597517f188?w=900&q=80"] },
      ],
    },
  ];

  // Base quantity pricing, plus finish + cutting surcharges → full matrix.
  const qtyBase = { 100: 149, 250: 299, 500: 499, 1000: 899, 2500: 1899 };
  const qtyOld = { 100: 199, 250: 399, 500: 699, 1000: 1499, 2500: 2999 };
  const finishDelta = { matte: 0, glossy: 0, soft_touch: 80, recycled: 40 };
  const cuttingDelta = { flat: 0, round: 49 };

  const variants = buildVariants(optionGroups, (combo) => {
    const base = qtyBase[combo.quantity];
    const price = base + finishDelta[combo.finish] + cuttingDelta[combo.cutting];
    const oldPrice = qtyOld[combo.quantity] + finishDelta[combo.finish] + cuttingDelta[combo.cutting];
    // Seed varied stock so the low-stock warning has something to show.
    const stock = combo.quantity === "2500" ? 6 : combo.finish === "soft_touch" ? 8 : 120;
    return { price, oldPrice, stock };
  });

  return {
    name: "Premium Visiting Cards",
    slug: "premium-visiting-cards",
    category: categoryId,
    description:
      "High-quality double-sided business cards printed on premium 350gsm card stock. Choose from matte, glossy, soft-touch and eco-friendly finishes.",
    details: [
      "Premium 350gsm card stock with double-sided full-color print",
      'Sizes: Standard 3.5×2", Square 2.5×2.5", Slim 3.5×1.75"',
      "Finishes: Matte, Glossy, Soft Touch, Recycled",
      "Optional spot UV and foil upgrades available at checkout",
    ],
    rating: 4.8,
    reviewCount: 12847,
    images: [
      "https://images.unsplash.com/photo-1606166187734-a4cb74079037?w=900&q=80",
      "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=900&q=80",
      "https://images.unsplash.com/photo-1611224885990-ab7363d1f2a9?w=900&q=80",
      "https://images.unsplash.com/photo-1620315808304-66597517f188?w=900&q=80",
    ],
    badges: [badge("best_seller"), badge("premium")],
    optionGroups,
    variants,
    isActive: true,
  };
}

function simpleProduct({ name, slug, categoryId, description, price, oldPrice, rating, reviewCount, badges = [], stock = 100, images = [] }) {
  // A single-group, single-variant product (e.g. flyers/letterheads) so simple
  // items don't need a matrix.
  const optionGroups = [
    {
      key: "quantity",
      label: "Quantity",
      type: "list",
      required: true,
      options: [
        { value: "50", label: "50 units" },
        { value: "100", label: "100 units", tag: "Save 15%", tagStyle: "green" },
        { value: "250", label: "250 units", tag: "Most Popular", tagStyle: "yellow" },
        { value: "500", label: "500 units", tag: "Save 35%", tagStyle: "green" },
      ],
    },
  ];
  const tier = { 50: 0.6, 100: 1, 250: 1.8, 500: 3.2 };
  const variants = optionGroups[0].options.map((o) => ({
    combo: { quantity: o.value },
    sku: `${slug}-${o.value}`.toUpperCase(),
    price: Math.round(price * tier[o.value]),
    oldPrice: oldPrice ? Math.round(oldPrice * tier[o.value]) : undefined,
    stock,
    isActive: true,
  }));
  return {
    name, slug, category: categoryId, description,
    details: description ? description.split("·").map((s) => s.trim()).filter(Boolean) : [],
    rating, reviewCount, images, badges,
    optionGroups, variants, isActive: true,
  };
}

async function run() {
  await connectDB();

  // Demo users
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

  // Demo phone customers (storefront OTP login). Codes are fixed dev overrides
  // — see DEV_OTP_OVERRIDES in auth.service.js.
  for (const d of [
    { phone: "919876543210", firstName: "Demo", lastName: "Customer", code: "1234" },
    { phone: "919999900000", firstName: "Dev", lastName: "Tester", code: "1111" },
  ]) {
    const exists = await User.findOne({ phone: d.phone });
    if (!exists) {
      await User.create({ phone: d.phone, firstName: d.firstName, lastName: d.lastName, name: `${d.firstName} ${d.lastName}`, role: "customer" });
      logger.info(`[seed] phone user created ${d.phone.slice(2)} / OTP ${d.code}`);
    }
  }

  // Fixed categories
  const catBySlug = {};
  for (const c of CATEGORIES) {
    const subs = (SUBCATEGORIES[c.slug] || []).map((name, i) => ({ name, slug: slugifyStr(name), isActive: true, order: i }));
    const existing = await Category.findOne({ slug: c.slug });
    const cat = await Category.findOneAndUpdate(
      { slug: c.slug },
      {
        $set: { name: c.name, order: c.order, isFixed: true, isActive: true },
        // Only seed subcategories on first insert (don't clobber admin edits).
        $setOnInsert: { lowStockThreshold: 10, subcategories: subs },
      },
      { upsert: true, new: true }
    );
    // Backfill subcategories for categories that pre-date this field.
    if (existing && (!existing.subcategories || existing.subcategories.length === 0)) {
      cat.subcategories = subs;
      await cat.save();
    }
    catBySlug[c.slug] = cat;
  }
  logger.info(`[seed] categories: ${CATEGORIES.length}`);

  // Global settings
  for (const s of SETTINGS) {
    await Setting.updateOne({ key: s.key }, { $set: { label: s.label }, $setOnInsert: { value: s.value } }, { upsert: true });
  }
  logger.info(`[seed] settings: ${SETTINGS.length}`);

  // Sample products
  const vc = catBySlug["visiting-cards"];
  const marketing = catBySlug["signs-posters-marketing"];
  const stationery = catBySlug["stationery-letterheads"];
  const labels = catBySlug["labels-stickers-packaging"];
  const clothing = catBySlug["clothing-caps"];
  const gifts = catBySlug["mugs-albums-gifts"];

  const U = (id) => `https://images.unsplash.com/photo-${id}?w=900&q=80`;

  const products = [
    visitingCardProduct(vc.id),
    simpleProduct({ name: "A5 Flyers", slug: "a5-flyers", categoryId: marketing.id, description: "150gsm gloss art paper · vivid full-color print, perfect for promotions and events.", price: 499, oldPrice: 699, rating: 4.6, reviewCount: 2341, badges: [badge("sale")], images: [U("1503694978374-8a2fa686963a"), U("1586281380349-632531db7ed4")] }),
    simpleProduct({ name: "Letterheads A4", slug: "letterheads-a4", categoryId: stationery.id, description: "120gsm executive bond paper with your branding — professional correspondence made easy.", price: 199, oldPrice: 299, rating: 4.5, reviewCount: 723, images: [U("1568871391051-21d9a661c1d9"), U("1531346878377-a5be20888e57")] }),
    simpleProduct({ name: "Roll-up Banner", slug: "roll-up-banner", categoryId: marketing.id, description: "850×2000mm premium vinyl roll-up with aluminium stand and carry case included.", price: 1299, oldPrice: 1899, rating: 4.9, reviewCount: 1102, badges: [badge("premium")], stock: 7, images: [U("1561070791-2526d30994b5"), U("1497005367839-6e852de72767")] }),
    simpleProduct({ name: "Custom Envelopes", slug: "custom-envelopes", categoryId: stationery.id, description: "Branded DL & A4 envelopes on 100gsm stock — make your mail unmistakably yours.", price: 349, oldPrice: 499, rating: 4.5, reviewCount: 412, images: [U("1579213838058-9eb44b14a814"), U("1607344645866-009c320c5ab8")] }),
    simpleProduct({ name: "Vinyl Stickers", slug: "vinyl-stickers", categoryId: labels.id, description: "Waterproof die-cut vinyl stickers, cut to any shape — dishwasher and weather safe.", price: 99, oldPrice: 149, rating: 4.7, reviewCount: 3421, badges: [badge("flash_sale")], images: [U("1626785774573-4b799315345d"), U("1611532736597-de2d4265fba3")] }),
    simpleProduct({ name: "Custom T-Shirts", slug: "custom-t-shirts", categoryId: clothing.id, description: "180gsm combed-cotton tees with full-color DTG print — soft, durable, true-to-color.", price: 399, oldPrice: 599, rating: 4.7, reviewCount: 1876, badges: [badge("best_seller")], images: [U("1521572163474-6864f9cf17ab"), U("1503341504253-dff4815485f1")] }),
    simpleProduct({ name: "Personalised Mugs", slug: "personalised-mugs", categoryId: gifts.id, description: "11oz ceramic mugs with a full-wrap photo print — microwave and dishwasher safe.", price: 249, oldPrice: 399, rating: 4.6, reviewCount: 1532, badges: [badge("eco")], stock: 9, images: [U("1514228742587-6b1558fcca3d"), U("1517256064527-09c73fc73e38")] }),
    simpleProduct({ name: "Embroidered Caps", slug: "embroidered-caps", categoryId: clothing.id, description: "Structured 6-panel caps with crisp embroidered logos — adjustable strap fits all.", price: 299, oldPrice: 449, rating: 4.5, reviewCount: 642, images: [U("1588850561407-ed78c282e89b"), U("1521369909029-2afed882baee")] }),
  ];

  // Category cover images (Unsplash)
  const CATEGORY_COVERS = {
    "visiting-cards": U("1586281380349-632531db7ed4"),
    "stationery-letterheads": U("1531346878377-a5be20888e57"),
    "signs-posters-marketing": U("1561070791-2526d30994b5"),
    "labels-stickers-packaging": U("1626785774573-4b799315345d"),
    "clothing-caps": U("1521572163474-6864f9cf17ab"),
    "mugs-albums-gifts": U("1514228742587-6b1558fcca3d"),
  };
  for (const [slug, image] of Object.entries(CATEGORY_COVERS)) {
    await Category.updateOne({ slug }, { $set: { image } });
  }
  logger.info(`[seed] category covers: ${Object.keys(CATEGORY_COVERS).length}`);

  // Map category id -> name so we can denormalise categoryName (mirrors what
  // the product service does on create/update).
  const catNameById = Object.values(catBySlug).reduce((m, c) => { m[String(c.id)] = c.name; return m; }, {});

  for (const p of products) {
    p.categoryName = catNameById[String(p.category)] || "";
    const existing = await Product.findOne({ slug: p.slug });
    if (existing) {
      Object.assign(existing, p);
      await existing.save();
    } else {
      await Product.create(p);
    }
  }
  logger.info(`[seed] products: ${products.length}`);

  // Templates (unchanged set)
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
