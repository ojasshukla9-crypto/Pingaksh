import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import type { PublicPropertyConfig } from "@/lib/config";
import { Reveal } from "./MotionPrimitives";

export function Footer({ config }: { config: PublicPropertyConfig }) {
  return (
    <footer className="bg-espresso text-warm-ivory/90 border-t border-antique-gold/40 pb-20 sm:pb-0 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <Reveal variant="fade-up" duration={700}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link
              href="/"
              className="inline-block bg-warm-ivory px-4 py-2.5 rounded-sm border border-antique-gold/45"
            >
              <Image
                src="/images/logo.png"
                alt={config.propertyName}
                width={176}
                height={85}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm text-warm-ivory/75 leading-relaxed">
              {config.heroSubcopy}
            </p>
            {config.instagramUrl || config.facebookUrl ? (
              <div className="mt-5 flex flex-wrap gap-3 text-xs">
                {config.instagramUrl ? (
                  <a
                    href={config.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 border border-antique-gold/45 text-champagne hover:bg-antique-gold/15 rounded-sm transition-colors"
                  >
                    Instagram
                  </a>
                ) : null}
                {config.facebookUrl ? (
                  <a
                    href={config.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 border border-antique-gold/45 text-champagne hover:bg-antique-gold/15 rounded-sm transition-colors"
                  >
                    Facebook
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="font-serif text-lg text-sandstone tracking-wide mb-4">
              Explore Pingaksh
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li>
                <Link href="/about" className="hover:text-sandstone transition-colors">
                  About Us & Architecture
                </Link>
              </li>
              <li>
                <Link href="/rooms" className="hover:text-sandstone transition-colors">
                  Rooms & Accommodation
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-sandstone transition-colors">
                  Property Gallery
                </Link>
              </li>
              <li>
                <Link href="/experiences" className="hover:text-sandstone transition-colors">
                  Rooftop & Surroundings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg text-sandstone tracking-wide mb-4">
              Reach & Timings
            </h3>
            <ul className="space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>{config.address}</span>
              </li>
              {config.phone ? (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-gold shrink-0" />
                  <a href={`tel:${config.phone}`} className="hover:text-sandstone">
                    {config.phone}
                  </a>
                </li>
              ) : null}
              {config.email ? (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-gold shrink-0" />
                  <a href={`mailto:${config.email}`} className="hover:text-sandstone">
                    {config.email}
                  </a>
                </li>
              ) : null}
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-gold shrink-0" />
                <span>
                  Check-in {config.checkInTime} · Check-out {config.checkOutTime}
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg text-sandstone tracking-wide mb-4">
              Guest Policies
            </h3>
            <p className="text-xs text-ivory/65 leading-relaxed line-clamp-4">
              {config.cancellationPolicy}
            </p>
            <div className="mt-5">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-maroon hover:bg-maroon-deep text-ivory text-xs tracking-[0.14em] uppercase font-medium rounded-sm transition-colors"
              >
                Send Guest Enquiry
              </Link>
            </div>
          </div>
          </div>
        </Reveal>

        <div className="mt-12 pt-6 border-t border-ivory/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/50">
          <p>
            © {new Date().getFullYear()} {config.propertyName}. Badi, Udaipur, Rajasthan.
          </p>
          <p>Contemporary Royal Rajasthani Hospitality</p>
        </div>
      </div>
    </footer>
  );
}
