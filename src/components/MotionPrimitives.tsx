"use client";

import React, { useEffect, useRef, useState } from "react";

export type RevealVariant =
  | "fade-up"
  | "fade-left"
  | "fade-right"
  | "zoom-soft"
  | "fade";

const HIDDEN_STATE: Record<RevealVariant, string> = {
  "fade-up": "opacity-0 translate-y-4",
  "fade-left": "opacity-0 -translate-x-4",
  "fade-right": "opacity-0 translate-x-4",
  "zoom-soft": "opacity-0 scale-[0.98]",
  fade: "opacity-0",
};

const VISIBLE_STATE = "opacity-100 translate-y-0 translate-x-0 scale-100";

export function Reveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 500,
  threshold = 0.08,
  className = "",
}: {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  threshold?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -12px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div
      ref={ref}
      data-reveal=""
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: visible ? `${delay}ms` : "0ms",
      }}
      className={`transition-[transform,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? VISIBLE_STATE : HIDDEN_STATE[variant]
      } ${className}`}
    >
      {children}
    </div>
  );
}
