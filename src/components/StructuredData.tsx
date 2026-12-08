import React from "react";
import type { SiteConfig } from "@/data/siteConfig";

export function StructuredData({ config }: { config: SiteConfig }) {
  const siteUrl = config.siteUrl;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: config.propertyName,
    description: config.heroSubcopy,
    url: siteUrl,
    image: `${siteUrl}${config.heroImageUrl}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: config.address,
      addressLocality: config.city,
      addressRegion: config.state,
      postalCode: config.postalCode,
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
