import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const failedSchema = z.object({
  bookingRef: z.string().min(1),
  reason: z.string().max(400).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = failedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    await prisma.booking.updateMany({
      where: {
        bookingRef: parsed.data.bookingRef,
        paymentStatus: { not: "PAID" },
      },
      data: {
        paymentStatus: "FAILED",
        adminNotes: parsed.data.reason
          ? `Payment failed: ${parsed.data.reason}`
          : "Payment failed or cancelled by guest",
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to record payment failure" }, { status: 500 });
  }
}
