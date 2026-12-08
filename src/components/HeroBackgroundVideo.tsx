"use client";

import React, { useEffect, useState } from "react";

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function HeroBackgroundVideo({
  src,
  poster,
}: {
  src: string;
  poster: string;
}) {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (!window.matchMedia("(min-width: 768px)").matches) {
      return;
    }
    const nav = navigator as Navigator & { connection?: NetworkInformationLike };
    const conn = nav.connection;
    if (conn?.saveData || (conn?.effectiveType && /^(slow-2g|2g|3g)$/.test(conn.effectiveType))) {
      return;
    }

    const timer = window.setTimeout(() => {
      setShouldLoad(true);
    }, 350);

    return () => window.clearTimeout(timer);
  }, []);

  if (!shouldLoad) return null;

  return (
    <video
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      aria-hidden="true"
      className="hidden md:block absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
