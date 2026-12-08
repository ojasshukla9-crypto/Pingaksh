import { prisma } from "./prisma";
import { safeJsonParse } from "./format";

export interface NearbyAttraction {
  name: string;
  distanceLabel: string;
  note: string;
}

export interface TransportHub {
  name: string;
  distanceLabel: string;
}

export interface PublicPropertyConfig {
  id: string;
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
  email: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  houseRules: string;
  taxPercent: number;
  taxLabel: string;
  extraChargeLabel: string;
  extraChargeAmount: number;
  razorpayConfigured: boolean;
  razorpayKeyId: string;
  razorpayTestMode: boolean;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  customDomain: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  nearbyAttractions: NearbyAttraction[];
  transportHubs: TransportHub[];
  googleAnalyticsId: string;
  showDemoNotice: boolean;
}

export async function getPublicPropertyConfig(): Promise<PublicPropertyConfig> {
  let row = await prisma.propertyConfig.findUnique({ where: { id: "default" } });
  if (!row) {
    row = await prisma.propertyConfig.create({ data: { id: "default" } });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || row.razorpayKeyId || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || row.razorpayKeySecret || "";

  return {
    id: row.id,
    propertyName: row.propertyName,
    tagline: row.tagline,
    heroHeadline: row.heroHeadline,
    heroSubcopy: row.heroSubcopy,
    heroImageUrl: row.heroImageUrl,
    aboutHeadline: row.aboutHeadline,
    aboutStory: row.aboutStory,
    philosophyText: row.philosophyText,
    architectureText: row.architectureText,
    culturalText: row.culturalText,
    address: row.address,
    city: row.city,
    state: row.state,
    country: row.country,
    postalCode: row.postalCode,
    phone: row.phone,
    whatsappNumber: row.whatsappNumber,
    email: row.email,
    checkInTime: row.checkInTime,
    checkOutTime: row.checkOutTime,
    cancellationPolicy: row.cancellationPolicy,
    houseRules: row.houseRules,
    taxPercent: row.taxPercent,
    taxLabel: row.taxLabel,
    extraChargeLabel: row.extraChargeLabel,
    extraChargeAmount: row.extraChargeAmount,
    razorpayConfigured: Boolean(keyId && keySecret),
    razorpayKeyId: keyId,
    razorpayTestMode: row.razorpayTestMode,
    instagramUrl: row.instagramUrl,
    facebookUrl: row.facebookUrl,
    youtubeUrl: row.youtubeUrl,
    customDomain: row.customDomain,
    googleMapsEmbedUrl: row.googleMapsEmbedUrl,
    googleMapsDirectionsUrl: row.googleMapsDirectionsUrl,
    nearbyAttractions: safeJsonParse<NearbyAttraction[]>(row.nearbyAttractionsJson, []),
    transportHubs: safeJsonParse<TransportHub[]>(row.transportHubsJson, []),
    googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID || row.googleAnalyticsId || "",
    showDemoNotice: row.showDemoNotice,
  };
}
