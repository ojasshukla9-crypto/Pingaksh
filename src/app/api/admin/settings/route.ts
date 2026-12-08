import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { safeJsonParse } from "@/lib/format";

const configUpdateSchema = z.object({
  propertyName: z.string().trim().min(2).max(160).optional(),
  tagline: z.string().trim().max(160).optional(),
  heroHeadline: z.string().trim().min(2).max(200).optional(),
  heroSubcopy: z.string().trim().max(600).optional(),
  heroImageUrl: z.string().trim().min(1).optional(),
  aboutHeadline: z.string().trim().max(240).optional(),
  aboutStory: z.string().trim().max(2500).optional(),
  philosophyText: z.string().trim().max(2500).optional(),
  architectureText: z.string().trim().max(2500).optional(),
  culturalText: z.string().trim().max(2500).optional(),
  address: z.string().trim().max(400).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  phone: z.string().trim().max(40).optional(),
  whatsappNumber: z.string().trim().max(40).optional(),
  email: z.string().trim().max(160).optional(),
  checkInTime: z.string().trim().max(40).optional(),
  checkOutTime: z.string().trim().max(40).optional(),
  cancellationPolicy: z.string().trim().max(2500).optional(),
  houseRules: z.string().trim().max(2500).optional(),
  taxPercent: z.coerce.number().min(0).max(40).optional(),
  taxLabel: z.string().trim().max(120).optional(),
  extraChargeLabel: z.string().trim().max(120).optional(),
  extraChargeAmount: z.coerce.number().min(0).max(100000).optional(),
  razorpayKeyId: z.string().trim().max(120).optional(),
  razorpayKeySecret: z.string().trim().max(160).optional(),
  razorpayTestMode: z.boolean().optional(),
  instagramUrl: z.string().trim().max(300).optional(),
  facebookUrl: z.string().trim().max(300).optional(),
  youtubeUrl: z.string().trim().max(300).optional(),
  customDomain: z.string().trim().max(200).optional(),
  googleMapsEmbedUrl: z.string().trim().max(800).optional(),
  googleMapsDirectionsUrl: z.string().trim().max(800).optional(),
  nearbyAttractions: z
    .array(
      z.object({
        name: z.string().trim(),
        distanceLabel: z.string().trim(),
        note: z.string().trim().optional().default(""),
      })
    )
    .optional(),
  transportHubs: z
    .array(
      z.object({
        name: z.string().trim(),
        distanceLabel: z.string().trim(),
      })
    )
    .optional(),
  googleAnalyticsId: z.string().trim().max(60).optional(),
  showDemoNotice: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  let config = await prisma.propertyConfig.findUnique({ where: { id: "default" } });
  if (!config) {
    config = await prisma.propertyConfig.create({ data: { id: "default" } });
  }
  const gallery = await prisma.galleryImage.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({
    config: {
      ...config,
      razorpayKeySecret: config.razorpayKeySecret ? "••••••••" : "",
      hasEnvRazorpayKeys: Boolean(
        process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
      ),
      nearbyAttractions: safeJsonParse(config.nearbyAttractionsJson, []),
      transportHubs: safeJsonParse(config.transportHubsJson, []),
    },
    gallery,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = configUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings input" },
        { status: 400 }
      );
    }

    const { nearbyAttractions, transportHubs, razorpayKeySecret, ...rest } = parsed.data;

    // Only OWNER can change Razorpay secret
    const dataToSave: Record<string, unknown> = { ...rest };
    if (
      razorpayKeySecret !== undefined &&
      razorpayKeySecret !== "••••••••" &&
      auth.session.role === "OWNER"
    ) {
      dataToSave.razorpayKeySecret = razorpayKeySecret;
    }
    if (nearbyAttractions !== undefined) {
      dataToSave.nearbyAttractionsJson = JSON.stringify(nearbyAttractions);
    }
    if (transportHubs !== undefined) {
      dataToSave.transportHubsJson = JSON.stringify(transportHubs);
    }

    const updated = await prisma.propertyConfig.update({
      where: { id: "default" },
      data: dataToSave,
    });

    return NextResponse.json({
      config: {
        ...updated,
        razorpayKeySecret: updated.razorpayKeySecret ? "••••••••" : "",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save settings" },
      { status: 400 }
    );
  }
}
