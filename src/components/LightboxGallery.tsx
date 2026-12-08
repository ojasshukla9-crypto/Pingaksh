"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, Expand } from "lucide-react";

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
  const touchStartX = useRef<number | null>(null);

  const filtered =
    selectedCategory === "All"
      ? images
      : images.filter((img) => img.category === selectedCategory);

  const openAt = (idx: number) => setActiveIndex(idx);
  const close = useCallback(() => setActiveIndex(null), []);

  const prev = useCallback(() => {
    setActiveIndex((curr) =>
      curr === null ? null : (curr - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const next = useCallback(() => {
    setActiveIndex((curr) =>
      curr === null ? null : (curr + 1) % filtered.length
    );
  }, [filtered.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, prev, next]);

  const availableCategories = CATEGORIES.filter(
    (cat) => cat === "All" || images.some((i) => i.category === cat)
  );

  const activeImage = activeIndex !== null ? filtered[activeIndex] : null;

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
                className={`px-4 py-2 text-xs tracking-[0.14em] uppercase rounded-sm border transition-all cursor-pointer ${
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
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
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

      {/* Full-Screen Lightbox with Mobile Swipe */}
      {activeImage ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.title}
          data-lenis-prevent=""
          className="fixed inset-0 z-50 bg-charcoal/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 animate-[fadeScaleIn_0.28s_cubic-bezier(0.22,1,0.36,1)]"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            if (delta > 45) prev();
            else if (delta < -45) next();
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between text-ivory">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-sandstone">
                {activeImage.category} · {(activeIndex ?? 0) + 1} / {filtered.length}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl text-ivory">{activeImage.title}</h3>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close lightbox"
              className="p-2.5 rounded-full bg-ivory/10 hover:bg-ivory/20 text-ivory transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 my-4 flex items-center justify-center max-w-6xl w-full mx-auto">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="hidden sm:flex absolute left-2 z-10 p-3 rounded-full bg-charcoal/70 hover:bg-maroon text-ivory border border-ivory/20 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="relative w-full h-[65vh] sm:h-[74vh]">
              <Image
                src={activeImage.imageUrl}
                alt={activeImage.altText}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="hidden sm:flex absolute right-2 z-10 p-3 rounded-full bg-charcoal/70 hover:bg-maroon text-ivory border border-ivory/20 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 max-w-4xl mx-auto w-full text-center sm:text-left">
            <p className="text-xs sm:text-sm text-ivory/80">
              {activeImage.caption || activeImage.altText}
            </p>
            <div className="flex sm:hidden items-center gap-4">
              <button
                type="button"
                onClick={prev}
                className="px-4 py-2 rounded-sm bg-ivory/15 text-ivory text-xs uppercase tracking-wider"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={next}
                className="px-4 py-2 rounded-sm bg-ivory/15 text-ivory text-xs uppercase tracking-wider"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
