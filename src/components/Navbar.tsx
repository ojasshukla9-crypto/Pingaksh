"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, MessageCircle } from "lucide-react";
import { WHATSAPP_GENERAL_MESSAGE } from "@/data/siteConfig";
import { buildWhatsAppEnquiryUrl } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/rooms", label: "Rooms" },
  { href: "/gallery", label: "Gallery" },
  { href: "/experiences", label: "Experiences" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({
  propertyName = "PINGAKSH",
  tagline = "A BOUTIQUE STAY",
  whatsappNumber = "+91 86905 44450",
  transparentOnTop = false,
}: {
  propertyName?: string;
  tagline?: string;
  whatsappNumber?: string;
  transparentOnTop?: boolean;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const useTransparent = transparentOnTop && !scrolled && !mobileOpen;
  const waHref = buildWhatsAppEnquiryUrl(whatsappNumber, WHATSAPP_GENERAL_MESSAGE);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        useTransparent
          ? "bg-gradient-to-b from-espresso/75 via-espresso/35 to-transparent text-soft-cream"
          : "bg-soft-cream/95 backdrop-blur-md text-espresso border-b border-antique-gold/35 shadow-[0_4px_20px_-14px_rgba(45,22,6,0.25)]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label={`${propertyName} – ${tagline}`}
            className={`group flex items-center transition-all duration-300 rounded-sm ${
              useTransparent
                ? "bg-warm-ivory/95 px-3 py-1.5 border border-antique-gold/40"
                : ""
            }`}
          >
            <Image
              src="/images/logo.png"
              alt={`${propertyName} – ${tagline}`}
              width={148}
              height={72}
              priority
              className="h-12 sm:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group text-[12px] tracking-[0.14em] uppercase font-medium transition-colors relative py-1 ${
                    useTransparent
                      ? active
                        ? "text-champagne"
                        : "text-soft-cream/95 hover:text-champagne"
                      : active
                      ? "text-walnut font-semibold"
                      : "text-espresso/80 hover:text-walnut"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-0.5 origin-left transition-transform duration-300 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    } ${useTransparent ? "bg-champagne" : "bg-antique-gold"}`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs tracking-[0.14em] uppercase font-semibold transition-all duration-300 rounded-sm hover:-translate-y-0.5 ${
                useTransparent
                  ? "bg-warm-ivory text-walnut hover:bg-soft-cream border border-antique-gold/40"
                  : "bg-walnut text-soft-cream hover:bg-walnut-deep shadow-sm"
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Enquire on WhatsApp
            </a>

            <button
              type="button"
              onClick={() =>
                setOpenPath((prev) => (prev === pathname ? null : pathname))
              }
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={`lg:hidden p-2 rounded-sm border transition-colors ${
                useTransparent
                  ? "border-soft-cream/45 text-soft-cream hover:bg-soft-cream/10"
                  : "border-antique-gold/45 text-walnut hover:bg-warm-ivory"
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div
          data-lenis-prevent=""
          className="lg:hidden bg-soft-cream border-t border-antique-gold/35 animate-[heroRise_0.25s_ease-out]"
        >
          <nav className="px-6 py-5 flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenPath(null)}
                  className={`py-2 text-sm tracking-[0.14em] uppercase font-medium border-b border-warm-ivory ${
                    active ? "text-walnut font-semibold" : "text-espresso/85"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpenPath(null)}
              className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 bg-walnut text-soft-cream text-xs tracking-[0.14em] uppercase font-semibold rounded-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Enquire on WhatsApp
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
