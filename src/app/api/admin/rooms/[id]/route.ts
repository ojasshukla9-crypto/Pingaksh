import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const updateRoomSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  subtitle: z.string().trim().max(160).optional(),
  description: z.string().trim().min(10).max(3000).optional(),
  totalRooms: z.coerce.number().int().min(1).max(100).optional(),
  maxAdults: z.coerce.number().int().min(1).max(12).optional(),
  maxChildren: z.coerce.number().int().min(0).max(12).optional(),
  maxOccupancy: z.coerce.number().int().min(1).max(16).optional(),
  bedConfig: z.string().trim().min(2).max(120).optional(),
  roomSizeSqFt: z.coerce.number().int().positive().nullable().optional(),
  baseRate: z.coerce.number().min(0).max(500000).optional(),
  amenities: z.array(z.string().trim().min(1)).optional(),
  images: z.array(z.string().trim().min(1)).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isDemoData: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = updateRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid room update" },
        { status: 400 }
      );
    }

    const { amenities, images, ...rest } = parsed.data;
    const room = await prisma.roomCategory.update({
      where: { id },
      data: {
        ...rest,
        ...(amenities !== undefined ? { amenitiesJson: JSON.stringify(amenities) } : {}),
        ...(images !== undefined ? { imagesJson: JSON.stringify(images) } : {}),
      },
    });

    return NextResponse.json({ room });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update room" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const bookingCount = await prisma.booking.count({ where: { roomCategoryId: id } });
    if (bookingCount > 0) {
      // Soft-deactivate if historical bookings exist so booking history remains intact
      const room = await prisma.roomCategory.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        softDeleted: true,
        room,
        message: "Room has existing bookings, so it was deactivated instead of permanently deleted.",
      });
    }

    await prisma.roomCategory.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete room" },
      { status: 400 }
    );
  }
}
