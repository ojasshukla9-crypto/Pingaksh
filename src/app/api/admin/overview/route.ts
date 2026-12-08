import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { addDaysDateStr, todayDateStr } from "@/lib/format";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const today = todayDateStr();
  const nextWeek = addDaysDateStr(today, 7);

  const [
    totalBookings,
    todaysArrivals,
    upcomingCheckIns,
    upcomingCheckOuts,
    pendingEnquiries,
    confirmedBookings,
    cancelledBookings,
    paidBookings,
    recentBookings,
    newEnquiriesCount,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({
      where: { checkIn: today, status: { in: ["CONFIRMED", "CHECKED_IN"] } },
    }),
    prisma.booking.count({
      where: {
        checkIn: { gte: today, lte: nextWeek },
        status: { in: ["CONFIRMED", "PENDING_ENQUIRY"] },
      },
    }),
    prisma.booking.count({
      where: {
        checkOut: { gte: today, lte: nextWeek },
        status: { in: ["CONFIRMED", "CHECKED_IN"] },
      },
    }),
    prisma.booking.count({
      where: { status: { in: ["PENDING_ENQUIRY", "PENDING_PAYMENT"] } },
    }),
    prisma.booking.count({
      where: { status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] } },
    }),
    prisma.booking.count({ where: { status: "CANCELLED" } }),
    prisma.booking.findMany({
      where: {
        status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] },
      },
      select: { totalAmount: true, paymentStatus: true },
    }),
    prisma.booking.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { roomCategory: { select: { name: true } } },
    }),
    prisma.enquiry.count({ where: { status: "NEW" } }),
  ]);

  const confirmedRevenue = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const collectedOnlineRevenue = paidBookings
    .filter((b) => b.paymentStatus === "PAID")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return NextResponse.json({
    metrics: {
      totalBookings,
      todaysArrivals,
      upcomingCheckIns,
      upcomingCheckOuts,
      pendingEnquiries: pendingEnquiries + newEnquiriesCount,
      confirmedBookings,
      cancelledBookings,
      confirmedRevenue,
      collectedOnlineRevenue,
    },
    recentBookings,
  });
}
