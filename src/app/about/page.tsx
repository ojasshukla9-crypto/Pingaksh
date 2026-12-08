import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { siteConfig, WHATSAPP_GENERAL_MESSAGE } from "@/data/siteConfig";
import { buildWhatsAppEnquiryUrl } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { JaaliDivider, SectionHeader } from "@/components/Ornament";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the hospitality philosophy, contemporary Rajasthani architecture, and serene guest experience of Pingaksh – A Boutique Stay in Badi, Udaipur.",
};

export default function AboutPage() {
  const waHref = buildWhatsAppEnquiryUrl(
    siteConfig.whatsappNumber,
    WHATSAPP_GENERAL_MESSAGE
  );

  return (
    <PublicShell>
      {/* Hero Banner */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-20 bg-ivory-deep border-b border-antique-gold/25">
        <Image
          src="/images/property/about-banner-fresco.webp"
          alt="Hand-painted Rajasthani floral fresco mandala artwork"
          fill
          priority
          quality={82}
          sizes="100vw"
          className="object-cover object-center banner-drift"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-soft-cream/70 via-soft-cream/75 to-soft-cream/35"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 hero-stagger">
          <SectionHeader
            align="center"
            eyebrow="ABOUT PINGAKSH · UDAIPUR, RAJASTHAN"
            title="A Heritage That Lives Beyond Time."
            subtitle="Set in the quiet hills of Badi, Udaipur, Pingaksh is a boutique stay inspired by the artistic heritage of Mewar, thoughtful architecture and the timeless beauty of the Aravalli landscape."
          />
        </div>
      </section>

      {/* Architecture & Interiors */}
      <section className="py-16 sm:py-24 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal
              variant="zoom-soft"
              className="lg:col-span-6 relative aspect-[4/3] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover"
            >
              <Image
                src="/images/property/about-exterior-sunset.webp"
                alt="Pingaksh – A Boutique Stay warm illuminated exterior at sunset in Badi, Udaipur"
                fill
                quality={82}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </Reveal>
            <Reveal variant="fade-up" delay={120} className="lg:col-span-6">
              <p className="text-xs uppercase tracking-[0.25em] text-gold-muted font-medium">
                HOSPITALITY PHILOSOPHY
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-maroon font-semibold">
                Unhurried Boutique Comfort
              </h2>
              <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                At Pingaksh, hospitality is an art of thoughtful comfort, genuine warmth and quiet moments, creating a welcoming boutique stay in the hills of Udaipur, Rajasthan.
              </p>
              <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                Inspired by the character of Mewar, the residence offers a calm sense of place, where considered design, open spaces and the surrounding Aravalli landscape shape each stay at Pingaksh.
              </p>
            </Reveal>
          </div>

          <JaaliDivider />

          {/* Cultural Influence */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal variant="fade-up" className="lg:col-span-6 order-2 lg:order-1">
              <p className="text-xs uppercase tracking-[0.25em] text-gold-muted font-medium">
                Rajasthani Craft &amp; Heritage
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-maroon font-semibold">
                A Living Expression of Mewar
              </h2>
              <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                Rooted in Mewar&rsquo;s artistic traditions, Pingaksh brings a quiet sense of heritage to your Udaipur stay, where floral motifs, thoughtful craftsmanship and timeless design create interiors that feel distinctive, welcoming and connected to place.
              </p>
              <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                From restful bedrooms to the dining, courtyard and conservatory spaces, each corner invites you to slow down and feel at home during your Udaipur stay.
              </p>
            </Reveal>
            <div className="lg:col-span-6 order-1 lg:order-2 grid grid-cols-2 gap-4">
              <Reveal
                variant="fade-up"
                delay={80}
                className="relative aspect-[3/4] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover"
              >
                <Image
                  src="/images/property/about-chandelier-gold.webp"
                  alt="Brass crystal chandelier beneath painted floral ceiling"
                  fill
                  quality={82}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center"
                />
              </Reveal>
              <Reveal
                variant="fade-up"
                delay={200}
                className="relative aspect-[3/4] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover"
              >
                <Image
                  src="/images/property/about-paintings-console-hq.webp"
                  alt="Framed Rajasthani paintings and tile-inlay wooden console"
                  fill
                  quality={82}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center"
                />
              </Reveal>
            </div>
          </div>

          <JaaliDivider />

          {/* Guest Experience */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal
              variant="zoom-soft"
              className="lg:col-span-6 relative aspect-[4/3] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover"
            >
              <Image
                src="/images/property/about-conservatory-hq.webp"
                alt="Glass conservatory lounge overlooking the Aravalli hills"
                fill
                quality={82}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-[50%_52%]"
              />
            </Reveal>
            <Reveal variant="fade-up" delay={120} className="lg:col-span-6">
              <p className="text-xs uppercase tracking-[0.25em] text-gold-muted font-medium">
                THE GUEST EXPERIENCE
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-maroon font-semibold">
                Light, Space &amp; Aravalli Horizons
              </h2>
              <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                At Pingaksh, mornings begin in the glass conservatory overlooking the Aravalli hills, while evenings bring sunset views from the rooftop terrace above Badi, Udaipur, amid peaceful green surroundings.
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  href="/rooms"
                  className="inline-flex items-center gap-2 bg-maroon hover:bg-maroon-deep text-ivory px-6 py-3 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
                >
                  Explore Rooms
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-maroon text-maroon hover:bg-maroon hover:text-ivory px-6 py-3 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enquire Now
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
