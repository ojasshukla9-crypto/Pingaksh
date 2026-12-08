"use client";

import React, { useEffect, useRef, useState } from "react";

export function ScrollRevealHeading({
  eyebrow,
  title,
  className = "",
}: {
  eyebrow: string;
  title: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = title.split(" ");

  return (
    <div ref={containerRef} className={`text-left max-w-2xl ${className}`}>
      <p
        data-reveal=""
        className={`text-[11px] sm:text-xs font-light tracking-[0.3em] uppercase mb-3 text-gold-tan transition-all duration-700 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] text-walnut flex flex-wrap gap-x-[0.26em] gap-y-1">
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden py-0.5"
          >
            <span
              style={{
                transitionDelay: `${idx * 85}ms`,
              }}
              className={`inline-block transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                visible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-5"
              }`}
            >
              {word}
            </span>
          </span>
        ))}
      </h2>
    </div>
  );
}
