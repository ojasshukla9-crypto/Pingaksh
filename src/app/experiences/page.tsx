import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Sun, Mountain, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { SectionHeader, JaaliDivider } from "@/components/Ornament";
import { Reveal } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Experiences & Surroundings",
  description:
    "Experience golden-hour Aravalli sunsets from the Pingaksh rooftop terrace, tranquil interiors, conservatory dining, and Udaipur's cultural surroundings.",
};

export default function ExperiencesPage() {
  const propertyExperiences = [
    {
      icon: Sun,
      eyebrow: "Rooftop Terrace",
      title: "Golden Hour Above Badi",
      image: "/images/property/rooftop-sunset-hq.jpg",
      objectClass: "object-center",
      description:
        "Our open rooftop terrace looks directly across the green canopy of Badi toward the Aravalli mountain ridge—ideal for quiet sunrise tea or unhurried evening skies.",
    },
    {
      icon: Mountain,
      eyebrow: "Aravalli Horizons",
      title: "Mountain & Sunset Views",
      image: "/images/property/mountain-sunset-hq.jpg",
      objectClass: "object-center",
      description:
        "Surrounded by open countryside and hillside silhouettes, the stay offers respite from urban noise while embracing Udaipur’s natural landscape.",
    },
    {
      icon: Sparkles,
      eyebrow: "Interiors & Dining",
      title: "Artistry & Conservatory Evenings",
      image: "/images/property/experiences-conservatory-14.jpg",
      objectClass: "object-[50%_52%]",
      description:
        "Spend relaxed hours beneath hand-painted floral ceilings, beside framed Rajasthani artworks, or gathered around handcrafted wooden tables in the glass conservatory.",
    },
  ];

  const udaipurHighlights = [
    {
      name: "Fateh Sagar Lake & Lakefront",
      detail:
        "Surrounded by the Aravalli hills, Fateh Sagar Lake offers a beautiful setting for scenic drives, leisurely lakeside walks and boat rides along its tranquil waters.",
    },
    {
      name: "City Palace & Lake Pichola",
      detail:
        "Discover the architectural heritage of Mewar at City Palace, with its historic courtyards, museum galleries and picturesque heritage ghats overlooking Lake Pichola.",
    },
    {
      name: "Sajjangarh (Monsoon Palace)",
      detail:
        "Perched above the city, Sajjangarh Monsoon Palace offers sweeping panoramic views of Udaipur's lakes, surrounding countryside and the distant Aravalli range.",
    },
    {
      name: "Badi Lake & Bahubali Hills",
      detail:
        "Explore the quieter natural surroundings of Badi Lake and Bahubali Hills, where peaceful waters, green landscapes and elevated viewpoints offer a scenic escape.",
    },
  ];

  return (
    <PublicShell>
      <section className="relative overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-16 bg-ivory-deep border-b border-antique-gold/25">
        <Image
          src="/images/property/experiences-banner-b3.png"
          alt="Rajasthani carved stone pavilion overlooking Aravalli hills and lake"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center banner-drift"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-soft-cream/25 via-soft-cream/75 to-soft-cream/60"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 hero-stagger">
          <SectionHeader
            align="center"
            eyebrow="ATMOSPHERE & SURROUNDINGS"
            title="A Slower Side of Udaipur"
            subtitle="At Pingaksh, a boutique stay in Badi, Udaipur, days unfold through quiet mornings, Rajasthani artistry and rooftop sunsets over the Aravalli hills, with the city’s lakes and heritage within reach."
          />
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-ivory overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {propertyExperiences.map((exp, idx) => (
            <div
              key={exp.title}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <Reveal
                variant="zoom-soft"
                className={`lg:col-span-6 relative aspect-[4/3] royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <Image
                  src={exp.image}
                  alt={exp.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className={`object-cover ${exp.objectClass}`}
                />
              </Reveal>
              <Reveal
                variant="fade-up"
                delay={120}
                className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-1" : ""}`}
              >
                <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold-muted font-medium">
                  <exp.icon className="w-4 h-4" />
                  {exp.eyebrow}
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl text-maroon font-semibold">
                  {exp.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-muted-ink leading-relaxed">
                  {exp.description}
                </p>
              </Reveal>
            </div>
          ))}

          <JaaliDivider />

          <div>
            <Reveal variant="fade-up">
              <SectionHeader
                eyebrow="EXPLORE UDAIPUR"
                title="Lakes, Palaces & Hillside Views"
                subtitle="Discover the places that give Udaipur its distinctive character, from tranquil lakes and historic palaces to scenic hilltop viewpoints. These notable Udaipur attractions are accessible by road from Pingaksh in Badi. Transfer and excursion arrangements can be requested directly with us."
              />
            </Reveal>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {udaipurHighlights.map((spot, idx) => (
                <Reveal key={spot.name} variant="fade-up" delay={idx * 90} className="h-full">
                  <div className="h-full p-6 bg-ivory-deep royal-frame luxury-card rounded-sm flex items-start gap-4">
                    <Compass className="w-5 h-5 text-maroon shrink-0 mt-1" />
                    <div>
                      <h3 className="font-serif text-xl text-maroon font-semibold">
                        {spot.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-ink leading-relaxed">
                        {spot.detail}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal variant="fade-up" delay={200} className="mt-12 text-center">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 bg-maroon hover:bg-maroon-deep text-ivory px-7 py-3.5 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 hover:-translate-y-0.5"
              >
                Plan Your Stay
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
