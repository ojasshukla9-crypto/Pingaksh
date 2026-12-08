import React from "react";

export function JaaliDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 py-1 ${className}`} aria-hidden="true">
      <span className="h-px w-16 sm:w-28 bg-antique-gold/65" />
      <svg
        width="34"
        height="20"
        viewBox="0 0 34 20"
        fill="none"
        className="text-antique-gold shrink-0"
      >
        <path
          d="M17 2C14.8 5.2 14.2 9.4 17 16.5C19.8 9.4 19.2 5.2 17 2Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M17 16.5C12.2 13.5 9.8 9.5 10.6 5.2C13.6 6.8 15.6 10.4 17 16.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M17 16.5C21.8 13.5 24.2 9.5 23.4 5.2C20.4 6.8 18.4 10.4 17 16.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M17 16.5C10.5 16.2 6.8 13.4 5.5 9.5C8.8 9.8 12.6 12.2 17 16.5Z"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M17 16.5C23.5 16.2 27.2 13.4 28.5 9.5C25.2 9.8 21.4 12.2 17 16.5Z"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-px w-16 sm:w-28 bg-antique-gold/65" />
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "center",
  light = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  light?: boolean;
}) {
  return (
    <div className={align === "center" ? "text-center max-w-3xl mx-auto" : "text-left max-w-2xl"}>
      <p
        className={`text-[11px] sm:text-xs font-light tracking-[0.3em] uppercase mb-3 ${
          light ? "text-champagne" : "text-gold-tan"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] ${
          light ? "text-soft-cream" : "text-walnut"
        }`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={`mt-4 text-sm sm:text-base leading-relaxed ${
            light ? "text-warm-ivory/90" : "text-muted-ink"
          }`}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
