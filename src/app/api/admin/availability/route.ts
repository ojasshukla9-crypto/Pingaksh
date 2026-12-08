import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { enumerateNights, isValidDateStr } from "@/lib/format";

const blockRangeSchema = z.object({
  type: z.literal("BLOCK_RANGE"),
  roomCategoryId: z.string().nullable().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  blockedRooms: z.coerce.number().int().min(1).max(999).default(999),
  reason: z.string().trim().min(2).max(200).default("Blocked by management"),
});

const seasonalRateSchema = z.object({
  type: z.literal("SEASONAL_RATE"),
  roomCategoryId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  nightlyRate: z.coerce.number().min(100).max(500000),
  minNights: z.coerce.number().int().min(1).max(30).default(1),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const [blockedDates, seasonalRates, rooms] = await Promise.all([
    prisma.blockedDate.findMany({
      include: { roomCategory: { select: { id: true, name: true } } },
      orderBy: { date: "asc" },
    }),
    prisma.seasonalRate.findMany({
      include: { roomCategory: { select: { id: true, name: true } } },
      orderBy: { startDate: "asc" },
    }),
    prisma.roomCategory.findMany({
      select: { id: true, name: true, totalRooms: true, baseRate: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return NextResponse.json({ blockedDates, seasonalRates, rooms });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (body?.type === "BLOCK_RANGE") {
      const parsed = blockRangeSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid block range" },
          { status: 400 }
        );
      }

      if (!isValidDateStr(parsed.data.startDate) || !isValidDateStr(parsed.data.endDate)) {
        return NextResponse.json({ error: "Invalid dates" }, { status: 400 });
      }
      if (parsed.data.endDate < parsed.data.startDate) {
        return NextResponse.json({ error: "End date must be on or after start date" }, { status: 400 });
      }

      // Include endDate inclusively by adding 1 day for enumerateNights
      const [y, m, d] = parsed.data.endDate.split("-").map(Number);
      const endPlusOne = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
      const dates = enumerateNights(parsed.data.startDate, endPlusOne);
      if (dates.length > 90) {
        return NextResponse.json({ error: "Maximum 90 days per block batch" }, { status: 400 });
      }

      const created = await prisma.$transaction(
        dates.map((date) =>
          prisma.blockedDate.create({
            data: {
              roomCategoryId: parsed.data.roomCategoryId || null,
              date,
              blockedRooms: parsed.data.blockedRooms,
              reason: parsed.data.reason,
            },
          })
        )
      );

      return NextResponse.json({ createdCount: created.length }, { status: 201 });
    }

    if (body?.type === "SEASONAL_RATE") {
      const parsed = seasonalRateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid seasonal rate" },
          { status: 400 }
        );
      }
      if (parsed.data.endDate < parsed.data.startDate) {
        return NextResponse.json({ error: "End date must be on or after start date" }, { status: 400 });
      }

      const rate = await prisma.seasonalRate.create({
        data: {
          roomCategoryId: parsed.data.roomCategoryId,
          name: parsed.data.name,
          startDate: parsed.data.startDate,
          endDate: parsed.data.endDate,
          nightlyRate: parsed.data.nightlyRate,
          minNights: parsed.data.minNights,
        },
        include: { roomCategory: { select: { id: true, name: true } } },
      });

      return NextResponse.json({ seasonalRate: rate }, { status: 201 });
    }

    return NextResponse.json({ error: "Unsupported action type" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save availability rule" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const sp = request.nextUrl.searchParams;
  const kind = sp.get("kind");
  const id = sp.get("id");

  if (!id || (kind !== "block" && kind !== "season")) {
    return NextResponse.json({ error: "Invalid delete parameters" }, { status: 400 });
  }

  if (kind === "block") {
    await prisma.blockedDate.delete({ where: { id } });
  } else {
    await prisma.seasonalRate.delete({ where: { id } });
  }

  return NextResponse.json({ deleted: true });
}
