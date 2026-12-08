"use client";

import React, { useState } from "react";
import Image from "next/image";

export interface RoomGalleryPhoto {
  src: string;
  alt: string;
  objectClass?: string;
}

export function RoomImageGallery({ photos }: { photos: RoomGalleryPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (photos.length === 0) return null;

  const activePhoto = photos[activeIndex] ?? photos[0];
  const thumbnails = photos
    .map((photo, index) => ({ photo, index }))
    .filter(({ index }) => index !== activeIndex)
    .slice(0, 3);

  return (
    <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col gap-3">
      <div className="relative aspect-square w-full rounded-sm overflow-hidden bg-sandstone/40 image-zoom-hover">
        <Image
          key={activePhoto.src}
          src={activePhoto.src}
          alt={activePhoto.alt}
          fill
          quality={80}
          sizes="(max-width: 1024px) 92vw, 40vw"
          className={`object-cover animate-[fadeScaleIn_0.35s_cubic-bezier(0.22,1,0.36,1)] ${
            activePhoto.objectClass || "object-center"
          }`}
        />
      </div>

      {thumbnails.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {thumbnails.map(({ photo, index }) => (
            <button
              key={`${photo.src}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View ${photo.alt}`}
              className="group relative aspect-[4/3] rounded-sm overflow-hidden border border-gold/25 hover:border-antique-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold transition-all duration-300 cursor-pointer"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                loading="lazy"
                quality={75}
                sizes="(max-width: 1024px) 30vw, 150px"
                className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
                  photo.objectClass || "object-center"
                }`}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
