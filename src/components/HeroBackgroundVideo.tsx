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

    let triggered = false;
    const triggerLoad = () => {
      if (triggered) return;
      triggered = true;
      cleanup();
      setShouldLoad(true);
    };

    const opts: AddEventListenerOptions = { passive: true, once: true };
    window.addEventListener("pointermove", triggerLoad, opts);
    window.addEventListener("wheel", triggerLoad, opts);
    window.addEventListener("keydown", triggerLoad, opts);

    let timerId: number | undefined;
    const scheduleIdleFallback = () => {
      timerId = window.setTimeout(triggerLoad, 6500);
    };

    if (document.readyState === "complete") {
      scheduleIdleFallback();
    } else {
      window.addEventListener("load", scheduleIdleFallback, { once: true });
    }

    function cleanup() {
      window.removeEventListener("pointermove", triggerLoad);
      window.removeEventListener("wheel", triggerLoad);
      window.removeEventListener("keydown", triggerLoad);
      window.removeEventListener("load", scheduleIdleFallback);
      if (timerId !== undefined) window.clearTimeout(timerId);
    }

    return cleanup;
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
