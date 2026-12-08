import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export async function GET() {
  const auth = await requireAdminApi(["OWNER", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const bookings = await prisma.booking.findMany({
    include: { roomCategory: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "Booking Ref",
    "Status",
    "Payment Status",
    "Method",
    "Room Category",
    "Check-In",
    "Check-Out",
    "Nights",
    "Rooms",
    "Adults",
    "Children",
    "Guest Name",
    "Guest Email",
    "Guest Phone",
    "Base Amount",
    "Tax Amount",
    "Extra Charges",
    "Total Amount",
    "Razorpay Order ID",
    "Razorpay Payment ID",
    "Created At",
  ];

  const rows = bookings.map((b) =>
    [
      b.bookingRef,
      b.status,
      b.paymentStatus,
      b.bookingMethod,
      b.roomCategory.name,
      b.checkIn,
      b.checkOut,
      b.nights,
      b.roomsCount,
      b.adults,
      b.children,
      b.guestName,
      b.guestEmail,
      b.guestPhone,
      b.baseAmount,
      b.taxAmount,
      b.extraChargesAmount,
      b.totalAmount,
      b.razorpayOrderId ?? "",
      b.razorpayPaymentId ?? "",
      b.createdAt.toISOString(),
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = [headers.map(csvCell).join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pingaksh-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
