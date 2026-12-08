"use client";

import React from "react";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { sanitizeWhatsAppDigits } from "@/lib/format";

function WhatsAppIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.616 4.647 1.787 6.669L2.667 29.333l6.835-1.751a13.28 13.28 0 0 0 6.502 1.693h.005c7.362 0 13.324-5.973 13.324-13.337 0-3.562-1.387-6.911-3.904-9.429a13.245 13.245 0 0 0-9.425-3.842Zm0 24.36h-.004a11.04 11.04 0 0 1-5.636-1.541l-.404-.24-4.056 1.04 1.084-3.955-.264-.42a11.02 11.02 0 0 1-1.69-5.875c0-6.095 4.96-11.056 11.06-11.056 2.954 0 5.731 1.151 7.819 3.241a10.99 10.99 0 0 1 3.237 7.82c0 6.097-4.96 10.986-11.056 10.986Zm6.068-8.285c-.333-.167-1.969-.972-2.274-1.083-.305-.111-.527-.167-.749.167-.222.333-.86 1.083-1.054 1.305-.194.222-.389.25-.722.083-.333-.167-1.406-.518-2.677-1.652-.989-.882-1.657-1.972-1.851-2.305-.194-.333-.021-.513.146-.68.15-.149.333-.389.5-.583.166-.194.222-.333.333-.555.111-.222.055-.416-.028-.583-.083-.167-.749-1.805-1.027-2.472-.27-.65-.545-.562-.749-.572-.194-.01-.416-.012-.638-.012s-.583.083-.888.416c-.305.333-1.166 1.139-1.166 2.777 0 1.639 1.194 3.222 1.36 3.444.167.222 2.349 3.588 5.691 5.03.795.343 1.416.548 1.9.701.798.254 1.525.218 2.099.132.64-.096 1.969-.805 2.247-1.583.278-.777.278-1.444.194-1.583-.083-.139-.305-.222-.638-.389Z" />
    </svg>
  );
}

export function FloatingActions({
  whatsappNumber,
  propertyName,
}: {
  whatsappNumber: string;
  propertyName: string;
}) {
  const digits = sanitizeWhatsAppDigits(whatsappNumber);
  const waHref = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(
        `Namaste ${propertyName}, I would like to enquire about room availability and rates.`
      )}`
    : "/contact#whatsapp-info";

  return (
    <>
      {/* Floating WhatsApp Logo Button in Brand Walnut & Champagne Gold */}
      <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40">
        {digits ? (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            title="Enquire on WhatsApp"
            className="w-13 h-13 sm:w-14 sm:h-14 flex items-center justify-center bg-walnut hover:bg-walnut-deep text-champagne rounded-full border border-champagne/60 transition-transform hover:scale-105 shadow-md"
          >
            <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          </a>
        ) : (
          <Link
            href="/book?method=whatsapp"
            aria-label="WhatsApp Booking Concierge"
            title="Enquire on WhatsApp"
            className="w-13 h-13 sm:w-14 sm:h-14 flex items-center justify-center bg-walnut hover:bg-walnut-deep text-champagne rounded-full border border-champagne/60 transition-transform hover:scale-105 shadow-md"
          >
            <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
          </Link>
        )}
      </div>

      {/* Mobile Sticky Bottom Booking CTA */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-soft-cream/95 backdrop-blur-md border-t border-antique-gold/40 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-serif text-sm tracking-[0.18em] text-walnut font-semibold truncate">
            PINGAKSH
          </p>
          <p className="text-[11px] text-gold-tan font-light tracking-wider uppercase truncate">
            Badi, Udaipur
          </p>
        </div>
        <Link
          href="/book"
          className="inline-flex items-center gap-1.5 bg-walnut text-soft-cream px-4 py-2.5 rounded-sm text-xs tracking-[0.14em] uppercase font-semibold shrink-0"
        >
          <CalendarCheck className="w-3.5 h-3.5 text-champagne" />
          Book Stay
        </Link>
      </div>
    </>
  );
}
