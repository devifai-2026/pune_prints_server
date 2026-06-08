// Default Home page content stored under the `home_content` setting.
// Admins edit this in the admin Home page; the storefront renders it.
const U = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80`;

export const DEFAULT_HOME_CONTENT = {
  // Top red announcement bar (site-wide, in the layout header).
  announcement: {
    enabled: true,
    text: "Get 30% OFF your first order. Use code PRINT30 at checkout.",
    code: "PRINT30",
  },
  promo: {
    enabled: true,
    text: "Buy More, Save More! Flat 5% OFF on Orders ₹10,000+",
    code: "SAVE5",
  },
  // Trust strip below the hero (icon is fixed per slot; text is editable).
  trust: {
    enabled: true,
    items: [
      { icon: "truck", title: "Free delivery", desc: "On orders above ₹500" },
      { icon: "shield", title: "100% guarantee", desc: "Or we'll reprint your order" },
      { icon: "returns", title: "Easy returns", desc: "Within 30 days" },
      { icon: "support", title: "Expert help", desc: "Free design support" },
    ],
  },
  hero: {
    layout: "full", // "full" = full-bleed page width · "centered" = constrained max width
    // Each tile shows a carousel of FRAMES; every frame has its own image AND
    // its own text/button, so the copy changes as the images cross-fade.
    slides: [
      {
        showText: true,
        bg: "linear-gradient(135deg, #f4ebe1 0%, #e8d9c4 50%, #d9c4a3 100%)",
        frames: [
          { image: U("1606166187734-a4cb74079037"), eyebrow: "Bestseller", title: "Visiting Cards", subtitle: "100 cards starting at ₹200", cta: "Shop now", href: "/products?category=Visiting Cards" },
          { image: U("1572044162444-ad60f128bdea"), eyebrow: "Premium finish", title: "Spot UV Cards", subtitle: "Glossy highlights from ₹299", cta: "Explore", href: "/products?category=Visiting Cards" },
        ],
      },
      {
        showText: true,
        bg: "linear-gradient(135deg, #f5dad3 0%, #e8b4ac 45%, #b88078 100%)",
        frames: [
          { image: U("1521572163474-6864f9cf17ab"), eyebrow: "Wardrobe staples", title: "Custom T-Shirts", subtitle: "100% cotton from ₹399", cta: "Design yours", href: "/products?category=Clothing & Caps" },
          { image: U("1588850561407-ed78c282e89b"), eyebrow: "Stay sharp", title: "Embroidered Caps", subtitle: "Structured caps from ₹299", cta: "Shop caps", href: "/products?category=Clothing & Caps" },
        ],
      },
    ],
  },
  promos: [
    {
      eyebrow: "Save 50%",
      title: "Premium Visiting Cards",
      desc: "Double-sided · 350gsm · Free design help",
      cta: "Shop cards",
      href: "/products?category=Visiting Cards",
      image: U("1611224885990-ab7363d1f2a9"),
    },
    {
      eyebrow: "New",
      title: "Custom Apparel",
      desc: "T-shirts, polos and caps from ₹299",
      cta: "Shop apparel",
      href: "/products?category=Clothing & Caps",
      image: U("1503341504253-dff4815485f1"),
    },
  ],
  designStrip: {
    enabled: true,
    eyebrow: "Need help designing?",
    title: "Free design consultation with every order",
    desc: "Upload your file, choose a template, or work one-on-one with our designers. We'll make sure your project looks perfect before it prints.",
    primaryCta: { label: "Start designing", href: "/design" },
    secondaryCta: { label: "Hire a designer", href: "/products" },
    image: U("1542744173-8e7e53415bb0"),
  },
  testimonials: {
    enabled: true,
    heading: "What our customers say",
    rating: 4.8,
    reviewCount: 84392,
    items: [
      { name: "Sarah J.", role: "Small Business Owner", rating: 5, text: "The visiting cards arrived in 3 days and the print quality is outstanding. Will order again." },
      { name: "Rohan K.", role: "Startup Founder", rating: 5, text: "Easy design tool, great prices, and they showed up exactly as previewed. Highly recommend." },
      { name: "Priya M.", role: "Event Planner", rating: 5, text: "I order flyers and banners every month — consistent quality and reliable delivery every time." },
    ],
  },
};
