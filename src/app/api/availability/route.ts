import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchRoomAvailability } from "@/lib/availability";

const querySchema = z.object({
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  adults: z.coerce.number().int().min(1).max(20).default(2),
  children: z.coerce.number().int().min(0).max(20).default(0),
  rooms: z.coerce.number().int().min(1).max(15).default(1),
  roomCategoryId: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const parsed = querySchema.safeParse({
      checkIn: sp.get("checkIn"),
      checkOut: sp.get("checkOut"),
      adults: sp.get("adults") ?? "2",
      children: sp.get("children") ?? "0",
      rooms: sp.get("rooms") ?? "1",
      roomCategoryId: sp.get("roomCategoryId") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid availability search parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await searchRoomAvailability({
      checkIn: parsed.data.checkIn,
      checkOut: parsed.data.checkOut,
      adults: parsed.data.adults,
      children: parsed.data.children,
      roomsCount: parsed.data.rooms,
      roomCategoryId: parsed.data.roomCategoryId,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to check availability" },
      { status: 400 }
    );
  }
}
