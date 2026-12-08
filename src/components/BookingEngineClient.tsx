"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  AlertCircle,
  MessageCircle,
  Send,
  ShieldCheck,
  Loader2,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import type { RoomAvailabilityResult } from "@/lib/availability";
import type { PublicPropertyConfig } from "@/lib/config";
import {
  addDaysDateStr,
  buildWhatsAppBookingUrl,
  diffNights,
  formatDisplayDate,
  todayDateStr,
} from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function BookingEngineClient({
  config,
  allRoomOptions,
}: {
  config: PublicPropertyConfig;
  allRoomOptions: { id: string; name: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const today = todayDateStr();

  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || today);
  const [checkOut, setCheckOut] = useState(
    searchParams.get("checkOut") || addDaysDateStr(searchParams.get("checkIn") || today, 2)
  );
  const [adults, setAdults] = useState(Number(searchParams.get("adults") || "2"));
  const [children, setChildren] = useState(Number(searchParams.get("children") || "0"));
  const [roomsCount, setRoomsCount] = useState(Number(searchParams.get("rooms") || "1"));
  const [filterCategoryId, setFilterCategoryId] = useState(
    searchParams.get("roomCategoryId") || ""
  );

  const [loadingAvail, setLoadingAvail] = useState(false);
  const [availError, setAvailError] = useState<string | null>(null);
  const [nights, setNights] = useState(2);
  const [rooms, setRooms] = useState<RoomAvailabilityResult[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    searchParams.get("roomCategoryId") || ""
  );

  // Guest form state
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const runSearch = useCallback(
    async (
      ci: string,
      co: string,
      ad: number,
      ch: number,
      rc: number,
      catId: string
    ) => {
      if (!ci || !co || diffNights(ci, co) <= 0) {
        setAvailError("Check-out date must be after check-in date.");
        return;
      }
      if (ci < today) {
        setAvailError("Check-in date cannot be in the past.");
        return;
      }
      setLoadingAvail(true);
      setAvailError(null);

      try {
        const qs = new URLSearchParams({
          checkIn: ci,
          checkOut: co,
          adults: String(ad),
          children: String(ch),
          rooms: String(rc),
        });
        if (catId) qs.set("roomCategoryId", catId);

        const res = await fetch(`/api/availability?${qs.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Could not check availability");
        }
        setNights(data.nights);
        setRooms(data.rooms);

        const firstAvailable = (data.rooms as RoomAvailabilityResult[]).find(
          (r) => r.isAvailable
        );
        setSelectedRoomId((prev) => {
          const prevMatches = (data.rooms as RoomAvailabilityResult[]).find(
            (r) => r.id === prev && r.isAvailable
          );
          if (prevMatches) return prev;
          return firstAvailable?.id || data.rooms[0]?.id || "";
        });
      } catch (err) {
        setAvailError(err instanceof Error ? err.message : "Failed to fetch availability");
      } finally {
        setLoadingAvail(false);
      }
    },
    [today]
  );

  useEffect(() => {
    let active = true;
    async function initialFetch() {
      const qs = new URLSearchParams({
        checkIn,
        checkOut,
        adults: String(adults),
        children: String(children),
        rooms: String(roomsCount),
      });
      if (filterCategoryId) qs.set("roomCategoryId", filterCategoryId);
      try {
        const res = await fetch(`/api/availability?${qs.toString()}`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          throw new Error(data.error || "Could not check availability");
        }
        setNights(data.nights);
        setRooms(data.rooms);
        const firstAvailable = (data.rooms as RoomAvailabilityResult[]).find(
          (r) => r.isAvailable
        );
        setSelectedRoomId((prev) => {
          const prevMatches = (data.rooms as RoomAvailabilityResult[]).find(
            (r) => r.id === prev && r.isAvailable
          );
          if (prevMatches) return prev;
          return firstAvailable?.id || data.rooms[0]?.id || "";
        });
      } catch (err) {
        if (active) {
          setAvailError(err instanceof Error ? err.message : "Failed to fetch availability");
        }
      } finally {
        if (active) setLoadingAvail(false);
      }
    }
    void initialFetch();
    return () => {
      active = false;
    };
    // Initial availability check on page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || null;

  async function handleSubmitBooking(
    method: "ONLINE_RAZORPAY" | "WHATSAPP" | "DIRECT_ENQUIRY"
  ) {
    setBookingError(null);
    if (!selectedRoom || !selectedRoom.isAvailable) {
      setBookingError("Please select an available room category for these dates.");
      return;
    }
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setBookingError("Please complete your full name, email address, and mobile number.");
      return;
    }

    setSubmitting(method);
    try {
      const createRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomCategoryId: selectedRoom.id,
          checkIn,
          checkOut,
          roomsCount,
          adults,
          children,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
          bookingMethod: method,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok) {
        throw new Error(createData.error || "Could not create booking");
      }

      const ref = createData.booking.bookingRef as string;

      if (method === "WHATSAPP") {
        if (createData.whatsappUrl) {
          window.open(createData.whatsappUrl, "_blank", "noopener,noreferrer");
        }
        router.push(`/booking/${ref}?via=whatsapp`);
        return;
      }

      if (method === "DIRECT_ENQUIRY") {
        router.push(`/booking/${ref}?via=enquiry`);
        return;
      }

      // ONLINE_RAZORPAY flow
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingRef: ref }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.configured) {
        throw new Error(
          orderData.error ||
            "Online payment credentials are not configured. Please use WhatsApp or Direct Stay Request."
        );
      }

      const scriptOk = await loadRazorpayScript();
      if (!scriptOk || !window.Razorpay) {
        throw new Error("Could not load Razorpay Checkout SDK. Check your connection.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: config.propertyName,
        description: `Booking ${ref} · ${selectedRoom.name}`,
        order_id: orderData.orderId,
        prefill: {
          name: guestName,
          email: guestEmail,
          contact: guestPhone,
        },
        theme: {
          color: "#6F3206",
        },
        modal: {
          ondismiss: async () => {
            await fetch("/api/payments/razorpay/failed", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ bookingRef: ref, reason: "Checkout dismissed by guest" }),
            });
            setSubmitting(null);
            setBookingError(
              `Payment was cancelled before completion. Reference ${ref} is saved—you may retry or book via WhatsApp.`
            );
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bookingRef: ref,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            router.push(`/booking/${ref}?via=razorpay`);
          } else {
            setBookingError(verifyData.error || "Payment verification failed.");
            setSubmitting(null);
          }
        },
      });

      rzp.on("payment.failed", async (resp: unknown) => {
        await fetch("/api/payments/razorpay/failed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingRef: ref,
            reason: JSON.stringify(resp).slice(0, 300),
          }),
        });
        setBookingError("Payment could not be completed. Please try again or use WhatsApp booking.");
        setSubmitting(null);
      });

      rzp.open();
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : "Booking failed");
      setSubmitting(null);
    }
  }

  return (
    <div className="space-y-10">
      {/* Step 1: Search Bar */}
      <div className="p-5 sm:p-6 bg-warm-ivory border border-antique-gold/45">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.1fr_0.9fr_0.95fr_0.85fr_1.3fr_auto] gap-3.5 lg:gap-3 items-end">
          <div>
            <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
              Check-In
            </label>
            <input
              type="date"
              min={today}
              value={checkIn}
              onChange={(e) => {
                const v = e.target.value;
                setCheckIn(v);
                if (v && checkOut <= v) setCheckOut(addDaysDateStr(v, 1));
              }}
              className="w-full h-12 px-3.5 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso focus:outline-none focus:border-walnut transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] font-normal tracking-[0.2em] uppercase text-gold-tan mb-2">
              Check-Out
            </label>
            <input
              type="date"
              min={checkIn ? addDaysDateStr(checkIn, 1) : addDaysDateStr(today, 1)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full h-12 px-3.5 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso focus:outline-none focus:border-walnut transition-colors"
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
                className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut cursor-pointer"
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
                className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut cursor-pointer"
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
                className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut cursor-pointer"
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
                value={filterCategoryId}
                onChange={(e) => setFilterCategoryId(e.target.value)}
                className="w-full h-12 pl-3.5 pr-8 bg-[#FCF7F0] border border-champagne/80 text-[13.5px] font-normal text-espresso appearance-none focus:outline-none focus:border-walnut cursor-pointer"
              >
                <option value="">All Categories</option>
                {allRoomOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gold-tan pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <button
              type="button"
              disabled={loadingAvail}
              onClick={() =>
                runSearch(checkIn, checkOut, adults, children, roomsCount, filterCategoryId)
              }
              className="w-full lg:w-auto h-12 px-7 bg-walnut hover:bg-walnut-deep text-soft-cream border border-walnut text-[13px] font-medium tracking-[0.06em] whitespace-nowrap inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>{loadingAvail ? "Checking..." : "Update Dates"}</span>
              <ArrowRight className="w-3.5 h-3.5 text-champagne shrink-0" />
            </button>
          </div>
        </div>

        {availError ? (
          <p className="mt-3 flex items-center gap-2 text-xs text-red-700 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {availError}
          </p>
        ) : null}
      </div>

      {/* Main Two-Column Booking Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Room Selection Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl sm:text-3xl text-maroon font-semibold">
              1. Select Available Room
            </h2>
            <span className="text-xs text-muted-ink">
              {nights} {nights === 1 ? "Night" : "Nights"} · {formatDisplayDate(checkIn)} –{" "}
              {formatDisplayDate(checkOut)}
            </span>
          </div>

          {loadingAvail ? (
            <div className="p-12 text-center bg-ivory-deep royal-frame rounded-sm">
              <Loader2 className="w-6 h-6 animate-spin text-maroon mx-auto mb-2" />
              <p className="text-sm text-muted-ink">Checking live room inventory...</p>
            </div>
          ) : rooms.length === 0 ? (
            <div className="p-8 bg-ivory-deep royal-frame rounded-sm text-sm text-muted-ink">
              No active room categories match your search.
            </div>
          ) : (
            rooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              return (
                <div
                  key={room.id}
                  onClick={() => room.isAvailable && setSelectedRoomId(room.id)}
                  className={`rounded-sm overflow-hidden border transition-all ${
                    isSelected
                      ? "bg-ivory-deep border-maroon ring-2 ring-maroon/20 shadow-md"
                      : room.isAvailable
                      ? "bg-ivory border-gold/35 hover:border-maroon/50 cursor-pointer"
                      : "bg-sandstone/25 border-sandstone opacity-75"
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <div className="sm:col-span-4 relative aspect-[4/3] sm:aspect-auto min-h-[180px]">
                      <Image
                        src={room.images[0] || "/images/property/bedroom-mandala.webp"}
                        alt={room.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 240px"
                        className="object-cover"
                      />
                    </div>
                    <div className="sm:col-span-8 p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-xl sm:text-2xl text-maroon font-semibold">
                              {room.name}
                            </h3>
                            <p className="text-xs text-muted-ink mt-0.5">
                              {room.bedConfig} · Max {room.maxOccupancy} Guests/Room ·{" "}
                              <span
                                className={
                                  room.availableRooms > 0
                                    ? "text-emerald-800 font-semibold"
                                    : "text-red-700 font-semibold"
                                }
                              >
                                {room.availableRooms} of {room.totalRooms} left
                              </span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-medium text-walnut">
                              Tariff on WhatsApp
                            </p>
                            <p className="text-[11px] text-muted-ink">Enquire for rates</p>
                          </div>
                        </div>

                        <p className="mt-2.5 text-xs sm:text-sm text-muted-ink line-clamp-2">
                          {room.description}
                        </p>

                        {!room.isAvailable && room.unavailableReason ? (
                          <p className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-800 border border-red-200 rounded-sm text-xs font-medium">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {room.unavailableReason}
                          </p>
                        ) : null}
                      </div>

                      {room.isAvailable ? (
                        <div className="mt-4 pt-3 border-t border-sandstone flex items-center justify-between gap-2">
                          <span className="text-xs text-walnut font-medium">
                            For best prices
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedRoomId(room.id)}
                            className={`px-4 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold cursor-pointer ${
                              isSelected
                                ? "bg-maroon text-ivory"
                                : "border border-maroon text-maroon hover:bg-maroon hover:text-ivory"
                            }`}
                          >
                            {isSelected ? (
                              <span className="inline-flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Selected
                              </span>
                            ) : (
                              "Select Room"
                            )}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary & Checkout Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Stay Summary */}
          <div className="p-6 bg-ivory-deep royal-frame rounded-sm">
            <h2 className="font-serif text-2xl text-maroon font-semibold mb-4">
              2. Stay & Tariff Enquiry Summary
            </h2>
            {selectedRoom ? (
              <div className="space-y-4 text-sm">
                <div className="pb-3 border-b border-sandstone">
                  <p className="font-semibold text-charcoal">{selectedRoom.name}</p>
                  <p className="text-xs text-muted-ink mt-0.5">
                    {formatDisplayDate(checkIn)} → {formatDisplayDate(checkOut)} ({nights}{" "}
                    {nights === 1 ? "night" : "nights"} × {roomsCount}{" "}
                    {roomsCount === 1 ? "room" : "rooms"})
                  </p>
                  <p className="text-xs text-muted-ink">
                    {adults} Adults{children > 0 ? `, ${children} Children` : ""}
                  </p>
                </div>

                <div className="p-4 bg-soft-cream border border-antique-gold/45 rounded-sm space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-walnut">
                    Tariff & Booking Rates
                  </p>
                  <p className="text-xs text-espresso/85 leading-relaxed">
                    For best prices, enquire directly on WhatsApp. Our hospitality team will share the exact room tariff and seasonal availability for your dates.
                  </p>
                  {(() => {
                    const directWa = buildWhatsAppBookingUrl({
                      whatsappNumber: config.whatsappNumber,
                      propertyName: config.propertyName,
                      checkIn,
                      checkOut,
                      adults,
                      children,
                      roomsCount,
                      roomName: selectedRoom.name,
                    });
                    return directWa ? (
                      <a
                        href={directWa}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-walnut hover:text-gold-tan underline underline-offset-4 pt-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-antique-gold" />
                        For best prices ({config.whatsappNumber})
                      </a>
                    ) : null;
                  })()}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-ink">Select an available room to continue.</p>
            )}
          </div>

          {/* Guest Details & WhatsApp / Enquiry Checkout */}
          <div className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-4">
            <h2 className="font-serif text-2xl text-maroon font-semibold">
              3. Guest Information & Enquiry
            </h2>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Primary guest full name"
                className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Arrival time, bedding preference, dietary notes..."
                className="w-full p-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
              />
            </div>

            {bookingError ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            ) : null}

            <div className="pt-2 space-y-3">
              {/* Primary Option: WhatsApp Booking & Price Enquiry */}
              <button
                type="button"
                disabled={Boolean(submitting) || !selectedRoom?.isAvailable}
                onClick={() => handleSubmitBooking("WHATSAPP")}
                className="w-full py-3.5 px-5 bg-walnut hover:bg-walnut-deep disabled:opacity-50 text-soft-cream rounded-sm text-xs uppercase tracking-[0.15em] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-champagne" />
                {submitting === "WHATSAPP"
                  ? "Opening WhatsApp..."
                  : "Enquire & Book on WhatsApp"}
              </button>

              {/* Direct Stay Request */}
              <button
                type="button"
                disabled={Boolean(submitting) || !selectedRoom?.isAvailable}
                onClick={() => handleSubmitBooking("DIRECT_ENQUIRY")}
                className="w-full py-3 px-5 border border-walnut text-walnut hover:bg-warm-ivory disabled:opacity-50 rounded-sm text-xs uppercase tracking-[0.15em] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting === "DIRECT_ENQUIRY"
                  ? "Submitting Request..."
                  : "Submit Stay Enquiry"}
              </button>
            </div>

            <p className="text-[11px] text-muted-ink flex items-start gap-1.5 pt-1">
              <ShieldCheck className="w-4 h-4 text-gold-muted shrink-0 mt-0.5" />
              <span>
                No card numbers are ever stored on our servers. A unique booking reference is generated immediately upon submission.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
