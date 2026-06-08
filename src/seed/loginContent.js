// Default content for the storefront login page right-side carousel, stored
// under the `login_content` setting. Admins edit this in the admin Settings
// page (with a live preview); the storefront login renders it.
const U = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80`;

export const DEFAULT_LOGIN_CONTENT = {
  // Auto-advance interval for the right-side carousel, in milliseconds.
  interval: 5000,
  slides: [
    {
      image: U("1606166187734-a4cb74079037"),
      heading: "Welcome to Pune Prints",
      subtext: "Sign in with your mobile number to track orders, save designs and reorder in one tap.",
    },
    {
      image: U("1572044162444-ad60f128bdea"),
      heading: "Premium printing, delivered",
      subtext: "From visiting cards to large-format banners — designed, printed and shipped across India.",
    },
    {
      image: U("1611224923853-80b023f02d71"),
      heading: "Your designs, always handy",
      subtext: "Every order and saved design lives in your account, ready whenever you need a reprint.",
    },
  ],
};
