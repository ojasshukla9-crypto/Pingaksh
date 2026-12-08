import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAtomicBooking } from "@/lib/availability";
import { getPublicPropertyConfig } from "@/lib/config";
import { buildWhatsAppBookingUrl } from "@/lib/format";

const bookingSchema = z.object({
  roomCategoryId: z.string().min(1, "Please select a room category"),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date"),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date"),
  roomsCount: z.coerce.number().int().min(1).max(15),
  adults: z.coerce.number().int().min(1).max(30),
  children: z.coerce.number().int().min(0).max(20),
  guestName: z.string().trim().min(2, "Full name is required").max(120),
  guestEmail: z.string().trim().email("Valid email address is required").max(160),
  guestPhone: z
    .string()
    .trim()
    .min(7, "Valid mobile number is required")
    .max(25)
    .regex(/^[+\d\s()-]+$/, "Invalid phone number format"),
  specialRequests: z.string().trim().max(1000).optional().default(""),
  bookingMethod: z.enum(["ONLINE_RAZORPAY", "WHATSAPP", "DIRECT_ENQUIRY"]),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid booking details",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const booking = await createAtomicBooking(parsed.data);
    const config = await getPublicPropertyConfig();

    const whatsappUrl = buildWhatsAppBookingUrl({
      whatsappNumber: config.whatsappNumber,
      propertyName: config.propertyName,
      guestName: booking.guestName,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      adults: booking.adults,
      children: booking.children,
      roomsCount: booking.roomsCount,
      roomName: booking.roomCategory.name,
      bookingRef: booking.bookingRef,
    });

    return NextResponse.json(
      {
        booking: {
          id: booking.id,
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
          guestEmail: booking.guestEmail,
          guestPhone: booking.guestPhone,
          roomName: booking.roomCategory.name,
          baseAmount: booking.baseAmount,
          taxAmount: booking.taxAmount,
          extraChargesAmount: booking.extraChargesAmount,
          totalAmount: booking.totalAmount,
        },
        whatsappUrl,
        whatsappConfigured: Boolean(whatsappUrl),
        razorpayConfigured: config.razorpayConfigured,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create booking" },
      { status: 400 }
    );
  }
}
