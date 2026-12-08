"use client";

import React, { useState } from "react";
import { ArrowRight, ChevronDown, AlertCircle } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import {
  addDaysDateStr,
  buildAvailabilityWhatsAppUrl,
  diffNights,
  todayDateStr,
} from "@/lib/format";

export interface RoomOption {
  id: string;
  name: string;
}

export function AvailabilitySearchWidget({
  rooms = [],
  initialCheckIn,
  initialCheckOut,
  initialAdults = 2,
  initialChildren = 0,
  initialRooms = 1,
  initialRoomCategoryId = "",
  variant = "hero",
}: {
  rooms?: RoomOption[];
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
  initialRooms?: number;
  initialRoomCategoryId?: string;
  variant?: "hero" | "inline";
}) {
  const today = todayDateStr();
  const [checkIn, setCheckIn] = useState(initialCheckIn || today);
  const [checkOut, setCheckOut] = useState(
    initialCheckOut || addDaysDateStr(initialCheckIn || today, 2)
  );
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);
  const [roomsCount, setRoomsCount] = useState(initialRooms);
  const [roomCategoryId, setRoomCategoryId] = useState(initialRoomCategoryId);
  const [error, setError] = useState<string | null>(null);

  function handleCheckInChange(val: string) {
    setCheckIn(val);
    setError(null);
    if (val && checkOut <= val) {
      setCheckOut(addDaysDateStr(val, 1));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates.");
      return;
    }
    if (checkIn < today) {
      setError("Check-in date cannot be in the past.");
      return;
    }
    if (diffNights(checkIn, checkOut) <= 0) {
      setError("Check-out date must be after check-in date.");
      return;
    }

    const selectedRoom = rooms.find((r) => r.id === roomCategoryId);
    const waUrl = buildAvailabilityWhatsAppUrl({
      whatsappNumber: siteConfig.whatsappNumber,
      checkIn,
      checkOut,
      adults,
      children,
      roomsCount,
      roomName: selectedRoom?.name,
    });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-full ${
        isHero
          ? "bg-soft-cream/95 sm:backdrop-blur-md border border-antique-gold/50 px-5 py-5 sm:px-7 sm:py-6 text-espresso"
          : "bg-warm-ivory border border-antique-gold/45 px-5 py-5 text-espresso"
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_0.9fr_0.95fr_0.85fr_1.3fr_auto] gap-3.5 lg:gap-3 items-end">
        <div className="min-w-0">
          <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
            Check-In
          </label>
          <input
            type="date"
            min={today}
            value={checkIn}
            onChange={(e) => handleCheckInChange(e.target.value)}
            required
            className="w-full min-w-0 max-w-full box-border appearance-none h-12 px-3.5 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso focus:outline-none focus:border-walnut transition-colors"
          />
        </div>

        <div className="min-w-0">
          <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
            Check-Out
          </label>
          <input
            type="date"
            min={checkIn ? addDaysDateStr(checkIn, 1) : addDaysDateStr(today, 1)}
            value={checkOut}
            onChange={(e) => {
              setCheckOut(e.target.value);
              setError(null);
            }}
            required
            className="w-full min-w-0 max-w-full box-border appearance-none h-12 px-3.5 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso focus:outline-none focus:border-walnut transition-colors"
          />
        </div>

        <div>
          <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
            Adults
          </label>
          <div className="relative">
            <select
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut transition-colors cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Adult" : "Adults"}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gold-tan pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
            Children
          </label>
          <div className="relative">
            <select
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut transition-colors cursor-pointer"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Child" : "Children"}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gold-tan pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
            Rooms
          </label>
          <div className="relative">
            <select
              value={roomsCount}
              onChange={(e) => setRoomsCount(Number(e.target.value))}
              className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut transition-colors cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Room" : "Rooms"}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gold-tan pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
            Room Category
          </label>
          <div className="relative">
            <select
              value={roomCategoryId}
              onChange={(e) => setRoomCategoryId(e.target.value)}
              className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut transition-colors cursor-pointer"
            >
              <option value="">All Categories</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gold-tan pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <button
            type="submit"
            className="w-full lg:w-auto h-12 px-7 bg-walnut hover:bg-walnut-deep text-soft-cream border border-walnut text-[13px] font-medium tracking-[0.06em] whitespace-nowrap inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <span>Check Availability</span>
            <ArrowRight className="w-3.5 h-3.5 text-champagne shrink-0" />
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-red-800 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </form>
  );
}
