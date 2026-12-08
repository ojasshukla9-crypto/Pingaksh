import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const sp = request.nextUrl.searchParams;
  const search = sp.get("search")?.trim() || "";
  const status = sp.get("status")?.trim() || "";
  const fromDate = sp.get("fromDate")?.trim() || "";
  const toDate = sp.get("toDate")?.trim() || "";

  const bookings = await prisma.booking.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(fromDate ? { checkIn: { gte: fromDate } } : {}),
      ...(toDate ? { checkIn: { lte: toDate } } : {}),
      ...(search
        ? {
            OR: [
              { bookingRef: { contains: search } },
              { guestName: { contains: search } },
              { guestEmail: { contains: search } },
              { guestPhone: { contains: search } },
            ],
          }
        : {}),
    },
    include: {
      roomCategory: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ bookings });
}
