import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const roomSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  subtitle: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().min(10).max(3000),
  totalRooms: z.coerce.number().int().min(1).max(100),
  maxAdults: z.coerce.number().int().min(1).max(12),
  maxChildren: z.coerce.number().int().min(0).max(12),
  maxOccupancy: z.coerce.number().int().min(1).max(16),
  bedConfig: z.string().trim().min(2).max(120),
  roomSizeSqFt: z.coerce.number().int().positive().nullable().optional(),
  baseRate: z.coerce.number().min(0).max(500000),
  amenities: z.array(z.string().trim().min(1)).default([]),
  images: z.array(z.string().trim().min(1)).default([]),
  isFeatured: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  isDemoData: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const rooms = await prisma.roomCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ rooms });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = roomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid room payload" },
        { status: 400 }
      );
    }

    const room = await prisma.roomCategory.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        subtitle: parsed.data.subtitle,
        description: parsed.data.description,
        totalRooms: parsed.data.totalRooms,
        maxAdults: parsed.data.maxAdults,
        maxChildren: parsed.data.maxChildren,
        maxOccupancy: parsed.data.maxOccupancy,
        bedConfig: parsed.data.bedConfig,
        roomSizeSqFt: parsed.data.roomSizeSqFt ?? null,
        baseRate: parsed.data.baseRate,
        amenitiesJson: JSON.stringify(parsed.data.amenities),
        imagesJson: JSON.stringify(parsed.data.images),
        isFeatured: parsed.data.isFeatured,
        isActive: parsed.data.isActive,
        isDemoData: parsed.data.isDemoData,
        sortOrder: parsed.data.sortOrder,
      },
    });

    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create room" },
      { status: 400 }
    );
  }
}
