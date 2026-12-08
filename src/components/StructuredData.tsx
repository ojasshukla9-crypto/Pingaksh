import React from "react";
import type { PublicPropertyConfig } from "@/lib/config";

export function StructuredData({ config }: { config: PublicPropertyConfig }) {
  const siteUrl =
    config.customDomain && config.customDomain.startsWith("http")
      ? config.customDomain
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: config.propertyName,
    description: config.heroSubcopy,
    url: siteUrl,
    image: `${siteUrl}/images/property/about-exterior-sunset.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: config.address,
      addressLocality: config.city,
      addressRegion: config.state,
      postalCode: config.postalCode || undefined,
      addressCountry: config.country,
    },
    checkinTime: config.checkInTime,
    checkoutTime: config.checkOutTime,
  };

  if (config.phone) schema.telephone = config.phone;
  if (config.email) schema.email = config.email;

  const sameAs = [config.instagramUrl, config.facebookUrl, config.youtubeUrl].filter(Boolean);
  if (sameAs.length > 0) schema.sameAs = sameAs;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
