import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/PublicShell";
import { LightboxGallery } from "@/components/LightboxGallery";
import { SectionHeader } from "@/components/Ornament";
import { Reveal } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Property Gallery",
  description:
    "Browse authentic photographs of Pingaksh – A Boutique Stay in Badi, Udaipur: exterior facade, bedrooms, hand-painted interiors, dining hall, courtyard, and sunset rooftop.",
};

export default async function GalleryPage() {
  const images = await prisma.galleryImage.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <PublicShell>
      <section className="relative overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16 bg-ivory-deep border-b border-antique-gold/25">
        <Image
          src="/images/property/gallery-banner-jharokha.png"
          alt="Rajasthani jharokha archway overlooking palace and Aravalli hills artwork"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center banner-drift"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-soft-cream/55 via-soft-cream/75 to-soft-cream/25"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 hero-stagger">
          <SectionHeader
            align="center"
            eyebrow="INSIDE PINGAKSH"
            title="A Glimpse of the Stay"
            subtitle="Explore the rooms and shared spaces of Pingaksh, a boutique stay in Badi, Udaipur. From hand-painted interiors and the courtyard to the glass conservatory and rooftop views across the Aravalli hills, each space has its own character."
          />
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-up">
            <LightboxGallery images={images} showCategoryTabs />
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
