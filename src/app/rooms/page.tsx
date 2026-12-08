import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  Check,
  Clock,
  Maximize2,
  MessageCircle,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicPropertyConfig } from "@/lib/config";
import { buildWhatsAppBookingUrl, safeJsonParse } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { AvailabilitySearchWidget } from "@/components/AvailabilitySearchWidget";
import { SectionHeader } from "@/components/Ornament";
import {
  RoomImageGallery,
  type RoomGalleryPhoto,
} from "@/components/RoomImageGallery";
import { Reveal } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rooms & Accommodation",
  description:
    "Explore boutique guest rooms at Pingaksh in Badi, Udaipur with hand-painted ceilings, balcony views, occupancy details, and direct online booking.",
};

const ROOM_GALLERIES_BY_SLUG: Record<string, RoomGalleryPhoto[]> = {
  "mandala-balcony-room": [
    {
      src: "/images/property/rooms-mandala-r1.jpg",
      alt: "The Mandala Room full bedroom interior with hand-painted ceiling",
      objectClass: "object-center",
    },
    {
      src: "/images/property/rooms-mandala-r2.jpg",
      alt: "The Mandala Room king bed and classic monochrome flooring",
      objectClass: "object-center",
    },
    {
      src: "/images/property/rooms-mandala-r4.jpg",
      alt: "The Mandala Room complimentary tea and coffee beverage tray",
      objectClass: "object-[50%_62%]",
    },
    {
      src: "/images/property/rooms-mandala-r5.jpg",
      alt: "The Mandala Room private en-suite bathroom vanity",
      objectClass: "object-center",
    },
  ],
  "botanical-fresco-room": [
    {
      src: "/images/property/rooms-fresco-d1.jpg",
      alt: "Botanical Fresco Deluxe Room with floral painted ceiling and Aravalli window view",
      objectClass: "object-[55%_55%]",
    },
    {
      src: "/images/property/rooms-fresco-d2.jpg",
      alt: "Botanical Fresco Deluxe Room king bed, window greens, and media console",
      objectClass: "object-center",
    },
    {
      src: "/images/property/rooms-fresco-d3.jpg",
      alt: "Botanical Fresco Deluxe Room writing desk, carved wooden chair, and TV wall",
      objectClass: "object-center",
    },
    {
      src: "/images/property/rooms-fresco-d4.jpg",
      alt: "Botanical Fresco wing corridor with chandelier and peacock artworks",
      objectClass: "object-center",
    },
  ],
};

export default async function RoomsPage() {
  const [config, rooms] = await Promise.all([
    getPublicPropertyConfig(),
    prisma.roomCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { baseRate: "asc" }],
    }),
  ]);

  return (
    <PublicShell>
      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-14 bg-ivory-deep border-b border-antique-gold/25">
        <Image
          src="/images/property/rooms-banner-b2.png"
          alt="Rajasthani peacock archway and Udaipur palace artwork"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center banner-drift"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-soft-cream/30 via-soft-cream/75 to-soft-cream/60"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="hero-stagger">
            <SectionHeader
              align="center"
              eyebrow="STAY WITH US"
              title="Boutique Rooms in Badi, Udaipur"
              subtitle="Discover thoughtfully appointed rooms at Pingaksh, where Mewar-inspired artistry meets quiet comfort. Select your preferred dates to explore room availability, current rates and applicable taxes for your stay."
            />
          </div>
          <div className="mt-8 hero-widget-enter">
            <AvailabilitySearchWidget
              rooms={rooms.map((r) => ({ id: r.id, name: r.name }))}
              variant="hero"
            />
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {rooms.map((room, idx) => {
            const dbImages = safeJsonParse<string[]>(room.imagesJson, [
              "/images/property/rooms-mandala-r1.jpg",
            ]);
            const galleryPhotos: RoomGalleryPhoto[] =
              ROOM_GALLERIES_BY_SLUG[room.slug] ||
              dbImages.map((src, i) => ({
                src,
                alt: `${room.name} view ${i + 1}`,
                objectClass: "object-center",
              }));

            const amenities = safeJsonParse<string[]>(room.amenitiesJson, []);
            const roomWaUrl = buildWhatsAppBookingUrl({
              whatsappNumber: config.whatsappNumber,
              propertyName: config.propertyName,
              roomName: room.name,
            });

            return (
              <Reveal key={room.id} variant="fade-up" delay={idx * 100}>
                <article
                  id={room.slug}
                  className="bg-ivory-deep royal-frame luxury-card rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                <RoomImageGallery photos={galleryPhotos} />

                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between bg-ivory/40 lg:border-l border-champagne/40">
                  <div>
                    {/* Header Row: Room Identity & Framed Tariff Quote Box */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-champagne/50">
                      <div className="min-w-0">
                        {room.subtitle ? (
                          <p className="text-[11px] text-gold-tan uppercase tracking-[0.22em] font-medium mb-1.5">
                            {room.subtitle}
                          </p>
                        ) : null}
                        <h2 className="font-serif text-3xl sm:text-[2.35rem] leading-[1.1] text-walnut font-semibold tracking-tight">
                          {room.name}
                        </h2>
                      </div>

                      <div className="shrink-0 bg-soft-cream border border-antique-gold/55 px-5 py-3.5 rounded-sm shadow-[0_2px_12px_rgba(45,22,6,0.05)] flex flex-col items-start sm:items-end justify-center min-w-[215px]">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-gold-tan font-semibold">
                          Room Tariff
                        </span>
                        {roomWaUrl ? (
                          <a
                            href={roomWaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-2 font-serif text-2xl leading-none font-semibold text-walnut hover:text-antique-gold transition-colors"
                          >
                            <MessageCircle className="w-4 h-4 text-antique-gold shrink-0" />
                            <span>For best prices</span>
                          </a>
                        ) : (
                          <p className="mt-1 font-serif text-2xl leading-none font-semibold text-walnut">
                            For best prices
                          </p>
                        )}
                        <span className="mt-1.5 text-[11px] text-muted-ink tracking-[0.03em]">
                          Direct WhatsApp Desk
                        </span>
                      </div>
                    </div>

                    {/* Room Narrative */}
                    <p className="mt-5 text-[15px] text-muted-ink leading-[1.75]">
                      {room.description}
                    </p>

                    {/* Structured Spec Highlights */}
                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-soft-cream/80 border border-champagne/50 rounded-sm p-4">
                      <div className="space-y-1">
                        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-tan font-medium">
                          <Users className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                          Occupancy
                        </span>
                        <p className="text-xs sm:text-[13px] font-semibold text-espresso">
                          Max {room.maxOccupancy} Guests
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-tan font-medium">
                          <BedDouble className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                          Bedding
                        </span>
                        <p className="text-xs sm:text-[13px] font-semibold text-espresso">
                          {room.bedConfig}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-tan font-medium">
                          <Maximize2 className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                          Area
                        </span>
                        <p className="text-xs sm:text-[13px] font-semibold text-espresso">
                          {room.roomSizeSqFt ? `${room.roomSizeSqFt} sq.ft.` : "Private Room"}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-gold-tan font-medium">
                          <CalendarCheck className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                          Availability
                        </span>
                        <p className="text-xs sm:text-[13px] font-semibold text-espresso">
                          {!room.isDemoData
                            ? `${room.totalRooms} ${room.totalRooms === 1 ? "Room" : "Rooms"} Available`
                            : "Live Date Check"}
                        </p>
                      </div>
                    </div>

                    {/* Amenities Grid */}
                    {amenities.length > 0 ? (
                      <div className="mt-6">
                        <p className="text-[11px] uppercase tracking-[0.22em] text-gold-tan font-semibold mb-3">
                          In-Room &amp; Stay Amenities
                        </p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {amenities.map((am) => (
                            <li
                              key={am}
                              className="flex items-center gap-2.5 bg-soft-cream/65 border border-champagne/40 px-3.5 py-2.5 rounded-sm text-xs sm:text-[13px] text-espresso font-medium"
                            >
                              <Check className="w-4 h-4 text-antique-gold shrink-0" />
                              <span>{am}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  {/* Action Footer Bar */}
                  <div className="mt-7 pt-5 border-t border-champagne/55 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="inline-flex items-center gap-2 text-xs text-muted-ink font-medium">
                      <Clock className="w-4 h-4 text-antique-gold shrink-0" />
                      <span>
                        Check-in {config.checkInTime} · Check-out {config.checkOutTime}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {roomWaUrl ? (
                        <a
                          href={roomWaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="h-11 px-5 border border-antique-gold/65 text-walnut hover:bg-soft-cream rounded-sm text-[11px] uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                          WhatsApp Desk
                        </a>
                      ) : null}
                      <Link
                        href={`/book?roomCategoryId=${room.id}`}
                        className="h-11 px-7 bg-maroon hover:bg-maroon-deep text-ivory rounded-sm text-[11px] uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
                      >
                        Book Now
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
              </Reveal>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
