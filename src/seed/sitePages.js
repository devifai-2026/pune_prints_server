// Default content for admin-editable info pages (stored under the `site_pages`
// setting). Most pages are { title, body } (plain text; blank line = paragraph,
// "- " = bullet). `about` is a richer structured object rendered by a custom page.
const A = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80`;

export const DEFAULT_SITE_PAGES = {
  about: {
    title: "About Pune Prints",
    subtitle:
      "A modern online printing studio helping businesses and individuals across India bring their ideas to life.",
    coverImage: A("1581091226825-a6a2a5aee158"),
    intro:
      "From visiting cards and flyers to banners, apparel and gifts, we combine premium materials, vivid full-color printing and a simple online design experience — so you can create professional print in minutes, not days.",
    sections: [
      {
        image: A("1542744173-8e7e53415bb0"),
        side: "left",
        heading: "Crafted with care",
        text: "Every order is produced on premium stock and quality-checked by hand before it ships. We obsess over crisp edges, true colors and finishes that feel as good as they look.",
      },
      {
        image: A("1556761175-5973dc0f32e7"),
        side: "right",
        heading: "Built for businesses",
        text: "Thousands of founders, marketers and event planners trust us for consistent quality and reliable delivery — with free design support on every order.",
      },
    ],
    stats: [
      { value: "10M+", label: "Prints delivered" },
      { value: "4.8/5", label: "Customer rating" },
      { value: "2–3 days", label: "Express delivery" },
    ],
  },
  careers: {
    title: "Careers at Pune Prints",
    subtitle: "We're a small, fast-moving team that cares deeply about craft and customer experience.",
    intro: "Join us in building India's most-loved online print studio. Browse current openings below and apply in minutes — or send us your details and we'll keep you in mind.",
  },
  contact: {
    title: "Contact Us",
    subtitle: "We're here to help — reach out and we'll get back within one business day.",
    email: "hello@puneprints.com",
    phone: "1800-419-2007",
    whatsapp: "+91 98765 43210",
    address: "Pune Prints, 4th Floor, Trade Centre, Senapati Bapat Road, Pune, Maharashtra 411016",
    hours: "Mon–Sat, 9:30 AM – 7:00 PM IST",
  },
  faq: {
    title: "Help & FAQ",
    subtitle: "Answers to the questions we hear most. Still stuck? Contact us anytime.",
    items: [
      { q: "How long does delivery take?", a: "Standard delivery is 5–7 business days; express is 2–3 business days. Free delivery on orders above ₹500." },
      { q: "What file formats do you accept?", a: "PDF, PNG and JPG at 300 DPI in CMYK with 2mm bleed. Our team reviews every file before printing." },
      { q: "Can I get help with my design?", a: "Yes — every order includes free design support, or you can hire a designer from any product page." },
      { q: "What is your return policy?", a: "We offer a 30-day satisfaction guarantee. Unused, non-personalised items can be returned within 30 days." },
      { q: "Do you offer bulk or corporate pricing?", a: "Absolutely. Use the Bulk Orders form in the footer and we'll send a custom quote with volume pricing." },
      { q: "How do I track my order?", a: "Use the Order Status page with your order ID, or sign in to see all your orders and their current stage." },
    ],
  },
  "order-status": {
    title: "Order Status",
    body:
      "To check the status of an order, sign in to your account and open your order history — each order shows its current stage from payment through production, shipping and delivery.\n\nYou'll also receive email updates at each stage. If you need help locating an order, reach out with your order number.",
  },
  shipping: {
    title: "Shipping Info",
    body:
      "Free delivery on orders above ₹500. Express delivery in 2–3 business days, standard delivery in 5–7 business days.\n\nOrders are produced and quality-checked before dispatch. You'll get a tracking link by email once your order ships.\n\nDelivery times may vary for remote pin codes and during peak seasons.",
  },
  returns: {
    title: "Returns",
    body:
      "We stand behind everything we print with a 30-day satisfaction guarantee.\n\n- Unused, undamaged, non-personalised items can be returned within 30 days\n- Custom-printed items are non-refundable unless defective or printed in error\n- If something's wrong with your order, we'll reprint or refund it\n\nTo start a return, contact us with your order number and a short description.",
  },
  "design-tips": {
    title: "Design Tips",
    body:
      "Great print starts with a great file. A few tips:\n\n- Work at 300 DPI in CMYK for true-to-print color\n- Keep important text and logos 3mm inside the trim line\n- Add 2mm bleed on all sides so there are no white edges\n- Use high-resolution images — avoid stretching small files\n- Outline or embed your fonts before exporting to PDF\n\nNot sure where to start? Use our templates or hire a designer.",
  },
  blog: {
    title: "The Pune Prints Blog",
    subtitle: "Ideas, guides and inspiration for your next print project.",
    posts: [
      {
        title: "5 visiting card mistakes that quietly cost you clients",
        date: "2026-05-20",
        coverImage: A("1611162617474-5b21e879e113"),
        text: "Your card is often the first physical impression you leave. Avoid low-resolution logos, cramped text near the trim, and finishes that fight your brand. Here's how to get a card that feels as professional as you are.",
      },
      {
        title: "Matte, glossy or soft-touch? Choosing the right finish",
        date: "2026-05-06",
        coverImage: A("1607344645866-009c320c5ab8"),
        text: "Finish changes how a print feels and how colors read. Matte is understated and easy to write on; glossy makes color pop; soft-touch feels premium in hand. We break down when to use each.",
      },
      {
        title: "Designing flyers that actually get read",
        date: "2026-04-22",
        coverImage: A("1586281380349-632531db7ed4"),
        text: "A great flyer leads with one clear message, uses hierarchy to guide the eye, and ends with an obvious next step. Steal our simple layout framework for events and promotions.",
      },
    ],
  },
};
