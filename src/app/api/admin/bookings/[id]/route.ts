import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

const updateSchema = z.object({
  status: z
    .enum([
      "PENDING_PAYMENT",
      "PENDING_ENQUIRY",
      "CONFIRMED",
      "CHECKED_IN",
      "CHECKED_OUT",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z
    .enum(["UNPAID", "CREATED", "PAID", "FAILED", "REFUNDED"])
    .optional(),
  adminNotes: z.string().max(2000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: parsed.data,
      include: { roomCategory: { select: { id: true, name: true } } },
    });

    return NextResponse.json({ booking });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update booking" },
      { status: 400 }
    );
  }
}
