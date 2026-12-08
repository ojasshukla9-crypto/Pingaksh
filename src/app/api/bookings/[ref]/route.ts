import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  const { ref } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { bookingRef: ref },
    include: {
      roomCategory: {
        select: {
          id: true,
          name: true,
          slug: true,
          bedConfig: true,
          imagesJson: true,
        },
      },
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking reference not found" }, { status: 404 });
  }

  return NextResponse.json({
    booking: {
      bookingRef: booking.bookingRef,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      bookingMethod: booking.bookingMethod,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: booking.nights,
      roomsCount: booking.roomsCount,
      adults: booking.adults,
      children: booking.children,
      guestName: booking.guestName,
      specialRequests: booking.specialRequests,
      baseAmount: booking.baseAmount,
      taxAmount: booking.taxAmount,
      extraChargesAmount: booking.extraChargesAmount,
      totalAmount: booking.totalAmount,
      razorpayPaymentId: booking.razorpayPaymentId,
      createdAt: booking.createdAt,
      roomCategory: booking.roomCategory,
    },
  });
}
