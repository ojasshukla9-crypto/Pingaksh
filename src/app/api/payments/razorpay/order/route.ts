import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";

const orderSchema = z.object({
  bookingRef: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid booking reference" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { bookingRef: parsed.data.bookingRef },
      include: { roomCategory: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (booking.paymentStatus === "PAID") {
      return NextResponse.json({ error: "Booking is already paid" }, { status: 400 });
    }
    if (booking.status === "CANCELLED") {
      return NextResponse.json({ error: "Cancelled bookings cannot be paid" }, { status: 400 });
    }

    const result = await createRazorpayOrder({
      amountInINR: booking.totalAmount,
      bookingRef: booking.bookingRef,
      notes: {
        bookingRef: booking.bookingRef,
        roomCategory: booking.roomCategory.name,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
      },
    });

    if (!result.configured) {
      return NextResponse.json(
        {
          configured: false,
          error: result.error,
        },
        { status: 503 }
      );
    }

    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        razorpayOrderId: result.order.id,
        paymentStatus: "CREATED",
      },
    });

    return NextResponse.json({
      configured: true,
      keyId: result.keyId,
      testMode: result.testMode,
      orderId: result.order.id,
      amount: result.order.amount,
      currency: result.order.currency,
      bookingRef: booking.bookingRef,
      guestName: booking.guestName,
      guestEmail: booking.guestEmail,
      guestPhone: booking.guestPhone,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to initialize payment order" },
      { status: 500 }
    );
  }
}
