export interface SiteConfig {
  propertyName: string;
  tagline: string;
  heroHeadline: string;
  heroSubcopy: string;
  heroImageUrl: string;
  aboutHeadline: string;
  aboutStory: string;
  philosophyText: string;
  architectureText: string;
  culturalText: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  whatsappNumber: string;
  whatsappUrl: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  houseRules: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  siteUrl: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  googleAnalyticsId: string;
}

const VERIFIED_ADDRESS =
  "Plot No. 13, Opposite Police Anveshan Bhawan, Tiger Hills, Badi, Udaipur, Rajasthan 313011";
const MAPS_QUERY = encodeURIComponent(
  "Plot no.13, opposite Police Anveshan Bhawan, Tiger Hills, Badi, Udaipur, Rajasthan 313011"
);

export const WHATSAPP_GENERAL_MESSAGE =
  "Namaste Pingaksh, I would like to enquire about room availability, tariffs and reservation details.";

export const siteConfig: SiteConfig = {
  propertyName: "Pingaksh – A Boutique Stay",
  tagline: "A Boutique Stay",
  heroHeadline: "Where Heritage Meets Serenity.",
  heroSubcopy:
    "An intimate stay shaped by Rajasthani artistry, timeless architecture and the quiet beauty of the Aravallis.",
  heroImageUrl: "/images/property/about-exterior-sunset.webp",
  aboutHeadline: "Inspired by the Artistry of Mewar",
  aboutStory:
    "Set among the greenery and Aravalli hills of Tiger Hills, Badi, Pingaksh offers a quieter perspective of Udaipur, shaped by regional craftsmanship and considered design.",
  philosophyText:
    "At Pingaksh, hospitality is an art of thoughtful comfort, genuine warmth and quiet moments, creating a welcoming boutique stay in the hills of Udaipur, Rajasthan.",
  architectureText:
    "The residence combines a sandstone-toned exterior, laser-cut jaali balcony screens, monochrome checkered marble flooring, a sunlit courtyard, an emerald-and-gold dining room, and a glass conservatory opening toward the hills.",
  culturalText:
    "Hand-painted floral ceiling medallions and botanical frescoes bring character to the interiors. Brass chandeliers, framed Rajasthani rural artworks and handcrafted tile-inlay woodwork complete the setting, with each detail reflecting the artistic heritage of Mewar.",
  address: VERIFIED_ADDRESS,
  city: "Udaipur",
  state: "Rajasthan",
  country: "India",
  postalCode: "313011",
  phone: "+91 86905 44450",
  whatsappNumber: "+91 86905 44450",
  whatsappUrl: "https://wa.me/918690544450",
  email: "reservations@pingakshstay.in",
  checkInTime: "1:00 PM",
  checkOutTime: "11:00 AM",
  cancellationPolicy:
    "Please reach out to our hospitality desk regarding reservation modifications or cancellation terms prior to your arrival date.",
  houseRules:
    "Government-issued photo ID is mandatory for all guests at check-in.",
  instagramUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://pingakshstay.in",
  googleMapsEmbedUrl: `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`,
  googleMapsDirectionsUrl: `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`,
  googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID || "",
};
