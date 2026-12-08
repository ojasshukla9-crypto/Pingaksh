"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, Expand, Loader2, RefreshCw } from "lucide-react";

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
  caption?: string;
}

const CATEGORIES = [
  "All",
  "Property Exterior",
  "Bedrooms",
  "Interiors",
  "Dining",
  "Common Areas",
  "Rooftop",
  "Views",
];

export function LightboxGallery({
  images,
  showCategoryTabs = true,
  columnsClass = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
}: {
  images: GalleryItem[];
  showCategoryTabs?: boolean;
  columnsClass?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, "loaded" | "error">>({});
  const [dragOffset, setDragOffset] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchCurrentX = useRef<number | null>(null);

  const filtered =
    selectedCategory === "All"
      ? images
      : images.filter((img) => img.category === selectedCategory);

  const openAt = (idx: number) => {
    setDragOffset(0);
    setActiveIndex(idx);
  };
  const close = useCallback(() => {
    setDragOffset(0);
    setActiveIndex(null);
  }, []);

  const prev = useCallback(() => {
    setDragOffset(0);
    setActiveIndex((curr) =>
      curr === null ? null : (curr - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const next = useCallback(() => {
    setDragOffset(0);
    setActiveIndex((curr) =>
      curr === null ? null : (curr + 1) % filtered.length
    );
  }, [filtered.length]);

  const markLoaded = useCallback((url: string) => {
    setStatusMap((prevMap) =>
      prevMap[url] === "loaded" ? prevMap : { ...prevMap, [url]: "loaded" }
    );
  }, []);

  const markError = useCallback((url: string) => {
    setStatusMap((prevMap) =>
      prevMap[url] === "error" ? prevMap : { ...prevMap, [url]: "error" }
    );
  }, []);

  const retryImage = useCallback((url: string) => {
    setStatusMap((prevMap) => {
      const nextMap = { ...prevMap };
      delete nextMap[url];
      return nextMap;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.lightboxOpen = "true";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      delete document.documentElement.dataset.lightboxOpen;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, prev, next]);

  const availableCategories = CATEGORIES.filter(
    (cat) => cat === "All" || images.some((i) => i.category === cat)
  );

  const activeImage = activeIndex !== null ? filtered[activeIndex] : null;
  const activeStatus = activeImage ? statusMap[activeImage.imageUrl] : undefined;

  return (
    <div>
      {showCategoryTabs ? (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {availableCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveIndex(null);
                }}
                className={`px-4 py-2 text-xs tracking-[0.14em] uppercase rounded-sm border transition-colors cursor-pointer ${
                  active
                    ? "bg-maroon text-ivory border-maroon shadow-sm"
                    : "bg-ivory-deep text-charcoal/80 border-gold/30 hover:border-maroon/50 hover:text-maroon"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className={`grid ${columnsClass} gap-5`}>
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openAt(idx)}
            className="group text-left bg-ivory-deep royal-frame luxury-card rounded-sm overflow-hidden image-zoom-hover cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-sandstone/40">
              <Image
                src={item.imageUrl}
                alt={item.altText}
                fill
                loading="lazy"
                quality={80}
                sizes="(max-width: 640px) 94vw, (max-width: 1024px) 47vw, 31vw"
                className="object-cover"
              />
              <div className="hidden sm:flex absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-end justify-between p-4">
                <span className="text-[11px] uppercase tracking-[0.18em] text-sandstone font-medium">
                  {item.category}
                </span>
                <span className="p-2 rounded-full bg-ivory/90 text-maroon shadow">
                  <Expand className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
            <div className="p-4">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-muted font-medium">
                {item.category}
              </p>
              <h3 className="font-serif text-lg text-maroon font-semibold mt-0.5">
                {item.title}
              </h3>
              {item.caption ? (
                <p className="text-xs text-muted-ink mt-1 line-clamp-2">{item.caption}</p>
              ) : null}
            </div>
          </button>
        ))}
      </div>

      {activeImage && typeof document !== "undefined"
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={activeImage.title}
              data-lenis-prevent=""
              style={{ touchAction: "pan-y" }}
              className="fixed inset-0 z-[9999] w-screen h-[100dvh] bg-[#0a0a0a] grid place-items-center overflow-hidden select-none"
              onTouchStart={(e) => {
                const x = e.touches[0]?.clientX ?? null;
                touchStartX.current = x;
                touchCurrentX.current = x;
                setDragOffset(0);
              }}
              onTouchMove={(e) => {
                if (touchStartX.current === null) return;
                const x = e.touches[0]?.clientX ?? touchStartX.current;
                touchCurrentX.current = x;
                const delta = x - touchStartX.current;
                setDragOffset(Math.max(-120, Math.min(120, delta * 0.45)));
              }}
              onTouchEnd={() => {
                if (touchStartX.current !== null && touchCurrentX.current !== null) {
                  const delta = touchCurrentX.current - touchStartX.current;
                  if (delta > 45) prev();
                  else if (delta < -45) next();
                }
                touchStartX.current = null;
                touchCurrentX.current = null;
                setDragOffset(0);
              }}
            >
              <button
                type="button"
                onClick={close}
                aria-label="Close photograph viewer"
                className="fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-[10000] w-10 h-10 flex items-center justify-center rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/30 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {activeStatus !== "loaded" && activeStatus !== "error" ? (
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  aria-hidden="true"
                >
                  <Loader2 className="w-7 h-7 text-white/75 animate-spin" />
                </div>
              ) : null}

              {activeStatus === "error" ? (
                <div className="relative z-10 text-center px-6 text-white/90 space-y-3">
                  <p className="text-sm">Could not load this photograph.</p>
                  <button
                    type="button"
                    onClick={() => retryImage(activeImage.imageUrl)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-white/15 hover:bg-white/25 text-xs uppercase tracking-wider text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    transform: dragOffset !== 0 ? `translate3d(${dragOffset}px, 0, 0)` : undefined,
                  }}
                  className="relative w-screen h-[100dvh] sm:w-[95vw] sm:h-[90dvh] sm:max-w-[95vw] sm:max-h-[90dvh] transition-transform duration-150 ease-out"
                >
                  <Image
                    key={activeImage.imageUrl}
                    ref={(node) => {
                      if (node?.complete && node.naturalWidth > 0) {
                        markLoaded(activeImage.imageUrl);
                      }
                    }}
                    src={activeImage.imageUrl}
                    alt={activeImage.altText}
                    fill
                    sizes="(max-width: 640px) 100vw, 95vw"
                    quality={80}
                    decoding="async"
                    priority
                    onLoad={() => markLoaded(activeImage.imageUrl)}
                    onError={() => markError(activeImage.imageUrl)}
                    className="w-full h-full object-contain select-none"
                  />
                </div>
              )}
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
