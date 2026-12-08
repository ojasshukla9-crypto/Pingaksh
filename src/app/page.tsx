import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Users,
  Sparkles,
  Sun,
  MapPin,
  UtensilsCrossed,
  Check,
  MessageCircle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicPropertyConfig } from "@/lib/config";
import { buildWhatsAppBookingUrl, safeJsonParse } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { AvailabilitySearchWidget } from "@/components/AvailabilitySearchWidget";
import { JaaliDivider, SectionHeader } from "@/components/Ornament";
import { ScrollRevealHeading } from "@/components/ScrollRevealHeading";
import { Reveal } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [config, rooms] = await Promise.all([
    getPublicPropertyConfig(),
    prisma.roomCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { baseRate: "asc" }],
    }),
  ]);

  const featuredRooms = rooms.filter((r) => r.isFeatured).slice(0, 4);
  const displayRooms = featuredRooms.length > 0 ? featuredRooms : rooms.slice(0, 4);

  return (
    <PublicShell transparentNav>
      {/* 1–8. FULL-SCREEN HERO + AVAILABILITY SEARCH WIDGET */}
      <section className="relative min-h-[92vh] lg:min-h-screen flex flex-col justify-end pt-28 pb-10 sm:pb-14 overflow-hidden bg-espresso">
        <Image
          src={config.heroImageUrl || "/images/property/about-exterior-sunset.jpg"}
          alt="Pingaksh – A Boutique Stay exterior facade illuminated at dusk in Badi, Udaipur"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={config.heroImageUrl || "/images/property/about-exterior-sunset.jpg"}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        >
          <source src="/videos/pingaksh-hero.mp4" type="video/mp4" />
        </video>
        <div
          className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-charcoal/60"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl text-soft-cream mb-8 sm:mb-10 hero-stagger">
            <p className="text-[11px] sm:text-xs font-light tracking-[0.36em] uppercase text-champagne">
              {config.propertyName.split("–")[0]?.trim() || "PINGAKSH"} · {config.tagline}
            </p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight leading-[1.06] text-soft-cream">
              {config.heroHeadline}
            </h1>
            <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-warm-ivory/90 leading-relaxed max-w-2xl">
              {config.heroSubcopy}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/book"
                className="inline-flex items-center gap-2.5 bg-walnut hover:bg-walnut-deep text-soft-cream border border-champagne/60 px-7 py-3.5 rounded-sm text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase transition-all duration-300 hover:-translate-y-0.5"
              >
                Book Your Stay
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 bg-ivory/10 hover:bg-ivory/20 backdrop-blur-sm text-ivory border border-ivory/35 px-6 py-3.5 rounded-sm text-xs sm:text-sm font-medium tracking-[0.14em] uppercase transition-all duration-300 hover:-translate-y-0.5"
              >
                Explore Rooms
              </Link>
            </div>
          </div>

          <div className="hero-widget-enter">
            <AvailabilitySearchWidget
              rooms={rooms.map((r) => ({ id: r.id, name: r.name }))}
              variant="hero"
            />
          </div>
        </div>
      </section>

      {/* 9. ABOUT PINGAKSH INTRODUCTION */}
      <section className="py-16 sm:py-24 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Reveal variant="fade-up" className="lg:col-span-6">
              <SectionHeader
                align="left"
                eyebrow="Badi · Udaipur · Rajasthan"
                title={config.aboutHeadline}
                subtitle={config.aboutStory}
              />
              <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                {config.culturalText}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-maroon hover:bg-maroon-deep text-ivory text-xs uppercase tracking-[0.16em] font-semibold rounded-sm transition-all duration-300 hover:-translate-y-0.5"
                >
                  Our Story & Craft
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-gold/50 text-maroon hover:bg-sandstone/40 text-xs uppercase tracking-[0.16em] font-semibold rounded-sm transition-all duration-300 hover:-translate-y-0.5"
                >
                  View Property Gallery
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-5">
              <Reveal
                variant="fade-up"
                delay={100}
                className="relative aspect-[3/4] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover mt-6"
              >
                <Image
                  src="/images/property/interiors-paintings-console.webp"
                  alt="Rajasthani framed artworks above handcrafted tile-inlay wooden console at Pingaksh"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </Reveal>
              <Reveal
                variant="fade-up"
                delay={220}
                className="relative aspect-[3/4] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover mb-6"
              >
                <Image
                  src="/images/property/interiors-nandi-corridor.jpg"
                  alt="Sculpted Nandi centerpiece on brass-inlaid console along the chandelier corridor at Pingaksh"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center"
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <JaaliDivider />

      {/* 10. FEATURED ACCOMMODATION SECTION */}
      <section className="py-16 sm:py-24 bg-ivory-deep overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <SectionHeader
              eyebrow="Accommodations"
              title="Thoughtfully Crafted Guest Rooms"
              subtitle="Each guest room pairs hand-painted Rajasthani ceiling artistry and warm timber furnishings with quiet modern comfort."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayRooms.map((room, idx) => {
              const images = safeJsonParse<string[]>(room.imagesJson, [
                "/images/property/bedroom-mandala.webp",
              ]);
              const amenities = safeJsonParse<string[]>(room.amenitiesJson, []);
              const roomWaUrl = buildWhatsAppBookingUrl({
                whatsappNumber: config.whatsappNumber,
                propertyName: config.propertyName,
                roomName: room.name,
              });
              return (
                <Reveal key={room.id} variant="fade-up" delay={idx * 120} className="h-full">
                  <article className="h-full bg-ivory royal-frame luxury-card rounded-sm overflow-hidden flex flex-col justify-between image-zoom-hover">
                    <div>
                      <div className="relative aspect-square w-full overflow-hidden bg-sandstone/40">
                        <Image
                          src={images[0] || "/images/property/the-mandala-room.jpg"}
                          alt={`${room.name} at Pingaksh – A Boutique Stay`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className={`object-cover ${
                            room.slug === "mandala-balcony-room"
                              ? "object-top"
                              : "object-[65%_50%]"
                          }`}
                        />
                      </div>
                      <div className="p-6 sm:p-7">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-maroon">
                            {room.name}
                          </h3>
                          {roomWaUrl ? (
                            <a
                              href={roomWaUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-walnut hover:text-gold-tan underline underline-offset-4"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                              For best prices
                            </a>
                          ) : (
                            <Link
                              href="/contact"
                              className="text-xs font-medium text-walnut underline underline-offset-4"
                            >
                              For best prices
                            </Link>
                          )}
                        </div>
                        <p className="mt-3 text-sm text-muted-ink leading-relaxed">
                          {room.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-4 text-xs text-charcoal/85 border-y border-sandstone py-3">
                          <span className="inline-flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-gold-muted" />
                            Up to {room.maxOccupancy} Guests
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <BedDouble className="w-4 h-4 text-gold-muted" />
                            {room.bedConfig}
                          </span>
                        </div>

                        {amenities.length > 0 ? (
                          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-muted-ink">
                            {amenities.slice(0, 4).map((am) => (
                              <li key={am} className="flex items-center gap-1.5 truncate">
                                <Check className="w-3.5 h-3.5 text-gold-muted shrink-0" />
                                <span className="truncate">{am}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </div>

                    <div className="px-6 sm:px-7 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        href={`/rooms#${room.slug}`}
                        className="text-xs uppercase tracking-[0.14em] font-semibold text-maroon hover:text-gold-muted transition-colors"
                      >
                        Room Details
                      </Link>
                      <Link
                        href={`/book?roomCategoryId=${room.id}`}
                        className="inline-flex items-center gap-2 bg-maroon hover:bg-maroon-deep text-ivory px-5 py-2.5 rounded-sm text-xs uppercase tracking-[0.14em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
                      >
                        Check Dates & Book
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. THE PINGAKSH EXPERIENCE */}
      <section className="relative py-16 sm:py-20 bg-walnut-deep text-soft-cream overflow-hidden">
        {/* Uncropped full architectural arch background image feathered seamlessly into Primary Walnut */}
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="relative h-full w-full max-w-5xl mx-auto [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]">
            <Image
              src="/images/property/badi-arches-bg.jpg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-contain object-center opacity-55 banner-drift"
            />
          </div>
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-b from-espresso/70 via-espresso/55 to-espresso/75 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <SectionHeader
              light
              eyebrow="THE PINGAKSH EXPERIENCE"
              title="A Distinct Sense of Place"
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Sparkles,
                title: "Rajasthani Heritage Interiors",
                text: "Discover the artistic character of Mewar through hand-painted floral ceilings, traditional detailing and thoughtfully curated interiors at Pingaksh, a boutique stay in Udaipur.",
              },
              {
                icon: UtensilsCrossed,
                title: "Dining & Conservatory",
                text: "Enjoy unhurried meals in the emerald-and-gold dining room or the glass conservatory lounge, with peaceful views across the surrounding Aravalli hills of Badi.",
              },
              {
                icon: Sun,
                title: "Rooftop Sunset Terrace",
                text: "An expansive rooftop terrace for golden-hour light and sweeping sunset views across the surrounding Aravalli hills, creating a peaceful setting to unwind outdoors.",
              },
              {
                icon: MapPin,
                title: "Serene Badi Setting",
                text: "Set in Badi, Udaipur, Pingaksh offers a peaceful hillside setting surrounded by greenery, with the Aravalli landscape adding to the sense of calm.",
              },
            ].map((item, idx) => (
              <Reveal key={item.title} variant="fade-up" delay={idx * 90} className="h-full">
                <div className="h-full p-6 rounded-sm bg-espresso/75 backdrop-blur-sm border border-champagne/40 luxury-card flex flex-col">
                  <item.icon className="w-6 h-6 text-champagne mb-4 shrink-0" />
                  <h3 className="font-serif text-xl text-soft-cream font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-warm-ivory/85 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 12. DINING AND COMMON SPACES */}
      <section className="py-16 sm:py-24 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <SectionHeader
              eyebrow="GATHERING SPACES"
              title="Dining Hall, Courtyard & Conservatory Lounge"
              subtitle="From leisurely mornings to relaxed evenings, thoughtfully designed indoor and open-air spaces offer a welcoming setting to gather, connect and unwind."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              {
                img: "/images/property/dining-hall-hq.jpg",
                label: "FORMAL DINING HALL",
                title: "Emerald Dining Room",
                desc: "A thoughtfully appointed dining room with framed Rajasthani paintings, carved wooden chairs, brass ceiling fans and coffered pendant lighting, opening onto the courtyard.",
                pos: "object-center",
              },
              {
                img: "/images/property/conservatory-lounge-hq.jpg",
                label: "GLASS CONSERVATORY",
                title: "Hill-View Lounge Seating",
                desc: "Arched steel-and-glass windows frame the Aravalli hills, while sculpted wooden drum tables and indoor palms lend the lounge a calm, warm, welcoming atmosphere.",
                pos: "object-[50%_55%]",
              },
              {
                img: "/images/property/courtyard-hq.jpg",
                label: "SANDSTONE COURTYARD",
                title: "Open-Air Courtyard",
                desc: "Textured stone walls, potted greenery and classic monochrome checkered flooring create an inviting open-air passage connecting the dining room with the upper terrace.",
                pos: "object-center",
              },
            ].map((space, idx) => (
              <Reveal key={space.title} variant="fade-up" delay={idx * 110} className="h-full">
                <div className="h-full bg-ivory-deep royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover flex flex-col">
                  <div className="relative aspect-square overflow-hidden bg-sandstone/40">
                    <Image
                      src={space.img}
                      alt={space.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className={`object-cover ${space.pos}`}
                    />
                  </div>
                  <div className="p-6 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-gold-muted font-semibold">
                      {space.label}
                    </p>
                    <h3 className="font-serif text-2xl text-maroon font-semibold mt-1">
                      {space.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-muted-ink leading-relaxed">
                      {space.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 13. ROOFTOP & SUNSET EXPERIENCE */}
      <section className="py-16 sm:py-24 bg-warm-ivory border-t border-antique-gold/30 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Reveal
                variant="zoom-soft"
                delay={60}
                className="relative aspect-[4/3] sm:aspect-[3/4] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover"
              >
                <Image
                  src="/images/property/rooftop-sunset-hq.jpg"
                  alt="Pingaksh rooftop terrace overlooking golden hour sunset in Badi, Udaipur"
                  fill
                  sizes="(max-width: 1024px) 100vw, 32vw"
                  className="object-cover object-[28%_50%]"
                />
              </Reveal>
              <Reveal
                variant="zoom-soft"
                delay={180}
                className="relative aspect-[4/3] sm:aspect-[3/4] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover"
              >
                <Image
                  src="/images/property/mountain-sunset-hq.jpg"
                  alt="Aravalli mountain sunset panorama viewed from Pingaksh in Badi, Udaipur"
                  fill
                  sizes="(max-width: 1024px) 100vw, 32vw"
                  className="object-cover object-center"
                />
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <ScrollRevealHeading
                eyebrow="GOLDEN HOUR ABOVE BADI"
                title="Rooftop Terrace & Aravalli Sunsets"
              />
              <Reveal variant="fade-up" delay={180}>
                <p className="mt-5 text-sm sm:text-base text-muted-ink leading-relaxed">
                  Set above Badi’s green canopy, the rooftop terrace at Pingaksh offers open-air views of the Aravalli hills and the surrounding Udaipur landscape. Enjoy the fresh hillside air, take in the changing light, and look out across the ridgelines.
                </p>
                <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                  Come up for a quiet morning or watch the sun set behind the hills. From soft daylight to warm evening skies, this rooftop setting offers a peaceful perspective on Badi, Udaipur.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    href="/experiences"
                    className="inline-flex items-center gap-2 bg-walnut hover:bg-walnut-deep text-soft-cream px-6 py-3 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Explore Experiences
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 border border-walnut text-walnut hover:bg-walnut hover:text-soft-cream px-6 py-3 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Enquire With Us
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
