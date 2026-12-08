import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getRazorpayCredentials, verifyRazorpaySignature } from "@/lib/razorpay";

const verifySchema = z.object({
  bookingRef: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Missing payment verification fields" }, { status: 400 });
    }

    const creds = await getRazorpayCredentials();
    if (!creds.configured) {
      return NextResponse.json({ error: "Razorpay is not configured" }, { status: 503 });
    }

    const booking = await prisma.booking.findUnique({
      where: { bookingRef: parsed.data.bookingRef },
    });

    if (!booking || booking.razorpayOrderId !== parsed.data.razorpay_order_id) {
      return NextResponse.json({ error: "Booking order mismatch" }, { status: 400 });
    }

    const isValid = verifyRazorpaySignature({
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
      keySecret: creds.keySecret,
    });

    if (!isValid) {
      await prisma.booking.update({
        where: { id: booking.id },
        data: { paymentStatus: "FAILED" },
      });
      return NextResponse.json({ error: "Invalid Razorpay payment signature" }, { status: 400 });
    }

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        razorpayPaymentId: parsed.data.razorpay_payment_id,
        razorpaySignature: parsed.data.razorpay_signature,
      },
    });

    return NextResponse.json({
      verified: true,
      bookingRef: updated.bookingRef,
      status: updated.status,
      paymentStatus: updated.paymentStatus,
      razorpayPaymentId: updated.razorpayPaymentId,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment verification error" },
      { status: 500 }
    );
  }
}
