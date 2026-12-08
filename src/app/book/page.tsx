import React, { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getPublicPropertyConfig } from "@/lib/config";
import { PublicShell } from "@/components/PublicShell";
import { SectionHeader } from "@/components/Ornament";
import { BookingEngineClient } from "@/components/BookingEngineClient";
import { Reveal } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Your Stay",
  description:
    "Check live room availability, transparent rates, and reserve your stay directly at Pingaksh – A Boutique Stay in Badi, Udaipur via Razorpay or WhatsApp.",
};

export default async function BookPage() {
  const [config, rooms] = await Promise.all([
    getPublicPropertyConfig(),
    prisma.roomCategory.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: [{ sortOrder: "asc" }, { baseRate: "asc" }],
    }),
  ]);

  return (
    <PublicShell>
      <section className="pt-28 pb-10 sm:pt-36 sm:pb-12 bg-maroon text-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 hero-stagger">
          <SectionHeader
            light
            align="left"
            eyebrow="Direct Reservations"
            title="Book Your Stay at Pingaksh"
            subtitle="Live inventory check, transparent tax breakdown, instant booking reference, and flexible WhatsApp or Razorpay checkout."
          />
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <Suspense fallback={<p className="text-sm text-muted-ink">Loading booking engine...</p>}>
              <BookingEngineClient config={config} allRoomOptions={rooms} />
            </Suspense>
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
