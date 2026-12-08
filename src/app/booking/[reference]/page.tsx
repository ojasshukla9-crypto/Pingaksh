import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Calendar,
  MapPin,
  ArrowLeft,
  Info,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicPropertyConfig } from "@/lib/config";
import {
  buildWhatsAppBookingUrl,
  formatDisplayDate,
  formatINR,
} from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmation",
  robots: { index: false, follow: false },
};

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const [booking, config] = await Promise.all([
    prisma.booking.findUnique({
      where: { bookingRef: reference },
      include: { roomCategory: true },
    }),
    getPublicPropertyConfig(),
  ]);

  if (!booking) {
    notFound();
  }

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

  const isConfirmed = booking.status === "CONFIRMED" || booking.paymentStatus === "PAID";

  return (
    <PublicShell>
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-24 bg-ivory">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="p-6 sm:p-10 bg-ivory-deep royal-frame rounded-sm">
            <div className="text-center pb-8 border-b border-sandstone">
              {isConfirmed ? (
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto mb-3" />
              ) : (
                <Clock className="w-12 h-12 text-gold-muted mx-auto mb-3" />
              )}
              <p className="text-xs uppercase tracking-[0.25em] text-gold-muted font-semibold">
                Booking Reference
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl text-maroon font-semibold tracking-wider">
                {booking.bookingRef}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-charcoal font-medium">
                {isConfirmed
                  ? "Your reservation is confirmed."
                  : booking.bookingMethod === "WHATSAPP"
                  ? "Your WhatsApp reservation request has been recorded."
                  : "Your stay request has been received and awaits front-desk confirmation."}
              </p>
              <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="px-3 py-1 rounded-sm bg-maroon text-ivory uppercase tracking-wider font-semibold">
                  Status: {booking.status.replace("_", " ")}
                </span>
                <span className="px-3 py-1 rounded-sm bg-sandstone text-charcoal uppercase tracking-wider font-semibold">
                  Payment: {booking.paymentStatus}
                </span>
              </div>
            </div>

            <div className="py-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-ink">Guest</p>
                  <p className="font-semibold text-charcoal mt-0.5">{booking.guestName}</p>
                  <p className="text-xs text-muted-ink">{booking.guestEmail}</p>
                  <p className="text-xs text-muted-ink">{booking.guestPhone}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-ink">Accommodation</p>
                  <p className="font-semibold text-charcoal mt-0.5">
                    {booking.roomCategory.name}
                  </p>
                  <p className="text-xs text-muted-ink">
                    {booking.roomsCount} {booking.roomsCount === 1 ? "Room" : "Rooms"} ·{" "}
                    {booking.adults} Adults
                    {booking.children > 0 ? `, ${booking.children} Children` : ""}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-ivory rounded-sm border border-gold/25 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-maroon mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-ink">Check-In</p>
                    <p className="font-semibold text-charcoal">
                      {formatDisplayDate(booking.checkIn)} (from {config.checkInTime})
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-maroon mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-ink">
                      Check-Out ({booking.nights} {booking.nights === 1 ? "Night" : "Nights"})
                    </p>
                    <p className="font-semibold text-charcoal">
                      {formatDisplayDate(booking.checkOut)} (by {config.checkOutTime})
                    </p>
                  </div>
                </div>
              </div>

              {booking.paymentStatus === "PAID" ? (
                <div className="space-y-2 pt-2 border-t border-sandstone">
                  <div className="flex justify-between text-muted-ink">
                    <span>Base Accommodation</span>
                    <span>{formatINR(booking.baseAmount)}</span>
                  </div>
                  <div className="flex justify-between text-muted-ink">
                    <span>
                      {config.taxLabel} ({config.taxPercent}%)
                    </span>
                    <span>{formatINR(booking.taxAmount)}</span>
                  </div>
                  {booking.extraChargesAmount > 0 ? (
                    <div className="flex justify-between text-muted-ink">
                      <span>{config.extraChargeLabel || "Additional Charges"}</span>
                      <span>{formatINR(booking.extraChargesAmount)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between pt-2 border-t border-gold/30 font-serif text-xl font-bold text-maroon">
                    <span>Total Paid</span>
                    <span>{formatINR(booking.totalAmount)}</span>
                  </div>
                  {booking.razorpayPaymentId ? (
                    <p className="text-xs text-emerald-800 pt-1">
                      Razorpay Payment Reference: <strong>{booking.razorpayPaymentId}</strong>
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="p-4 bg-soft-cream rounded-sm border border-antique-gold/45 text-xs text-espresso/90 space-y-1">
                  <p className="font-semibold text-walnut uppercase tracking-wider">
                    Room Tariff & Confirmation
                  </p>
                  <p>
                    For prices and booking confirmation, enquire directly on WhatsApp{" "}
                    {config.whatsappNumber ? `(${config.whatsappNumber})` : "with our hospitality desk"}.
                  </p>
                </div>
              )}

              <div className="p-4 bg-ivory rounded-sm border border-gold/25 text-xs text-muted-ink space-y-1.5">
                <p className="flex items-start gap-2 text-charcoal font-medium">
                  <MapPin className="w-4 h-4 text-maroon shrink-0" />
                  <span>{config.address}</span>
                </p>
                <p>{config.cancellationPolicy}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-sandstone flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-maroon hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Home
              </Link>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-walnut hover:bg-walnut-deep text-soft-cream px-5 py-3 rounded-sm text-xs uppercase tracking-wider font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-champagne" />
                  Send Reference on WhatsApp
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-walnut bg-warm-ivory border border-antique-gold/50 px-3 py-2 rounded-sm">
                  <Info className="w-4 h-4 shrink-0 text-gold-tan" />
                  Our hospitality desk will reach out shortly via your email or phone.
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
