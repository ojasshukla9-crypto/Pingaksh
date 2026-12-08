"use client";

import React, { useState } from "react";
import { MessageCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import {
  buildWhatsAppEnquiryUrl,
  diffNights,
  formatDisplayDate,
} from "@/lib/format";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Stay Enquiry");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("");
  const [message, setMessage] = useState("");
  const [whatsappHref, setWhatsappHref] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.trim().length < 7) {
      setError("Please enter a valid mobile or WhatsApp number.");
      return;
    }
    if (checkIn && checkOut && diffNights(checkIn, checkOut) <= 0) {
      setError("Preferred check-out date must be after preferred check-in date.");
      return;
    }
    if (message.trim().length < 5) {
      setError("Please include your enquiry message.");
      return;
    }

    const lines = [
      `Namaste Pingaksh, I would like to share a stay enquiry:`,
      `• Full Name: ${name.trim()}`,
      `• Email: ${email.trim()}`,
      `• Mobile / WhatsApp: ${phone.trim()}`,
      `• Subject: ${subject.trim() || "Stay Enquiry"}`,
    ];

    if (checkIn) lines.push(`• Preferred Check-In: ${formatDisplayDate(checkIn)}`);
    if (checkOut) lines.push(`• Preferred Check-Out: ${formatDisplayDate(checkOut)}`);
    if (guests.trim()) lines.push(`• Total Guests: ${guests.trim()}`);
    lines.push(`• Message: ${message.trim()}`);

    const url = buildWhatsAppEnquiryUrl(
      siteConfig.whatsappNumber,
      lines.join("\n")
    );

    setWhatsappHref(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  if (whatsappHref) {
    return (
      <div className="p-8 bg-ivory-deep royal-frame rounded-sm text-center">
        <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
        <h3 className="font-serif text-2xl text-maroon font-semibold">
          Send Your Enquiry on WhatsApp
        </h3>
        <p className="mt-2 text-sm text-muted-ink max-w-md mx-auto leading-relaxed">
          Your enquiry details have been prepared for WhatsApp. You can send your message directly to our hospitality desk on WhatsApp using the button below.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-walnut hover:bg-walnut-deep text-soft-cream px-6 py-3 rounded-sm text-xs uppercase tracking-[0.14em] font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-champagne" />
            Open WhatsApp Enquiry
          </a>
          <button
            type="button"
            onClick={() => setWhatsappHref(null)}
            className="px-5 py-3 border border-maroon text-maroon hover:bg-maroon hover:text-ivory text-xs uppercase tracking-[0.14em] font-semibold rounded-sm transition-colors cursor-pointer"
          >
            Edit Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 bg-ivory-deep royal-frame rounded-sm space-y-5">
      <div className="pb-4 border-b border-champagne/50">
        <p className="text-[11px] uppercase tracking-[0.25em] text-gold-tan font-medium">
          PERSONALISED ENQUIRIES
        </p>
        <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl text-maroon font-semibold">
          Let Us Know How We Can Assist
        </h3>
        <p className="mt-2 text-xs sm:text-sm text-muted-ink leading-relaxed">
          Planning a stay at Pingaksh? Whether you have questions about room preferences, group bookings or arrival arrangements, share your details and send your enquiry directly via WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
            Mobile / WhatsApp Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Stay Enquiry"
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div className="min-w-0">
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5 whitespace-nowrap">
            Preferred Check-In
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full min-w-0 max-w-full box-border appearance-none h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5 whitespace-nowrap">
            Preferred Check-Out
          </label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full min-w-0 max-w-full box-border appearance-none h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5 whitespace-nowrap">
            Total Guests
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            placeholder="e.g. 2"
            className="w-full min-w-0 max-w-full box-border h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
          Message *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your room preferences, arrival timing, or group stay questions..."
          className="w-full p-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
        />
      </div>

      {error ? (
        <p className="flex items-center gap-2 text-xs text-red-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-maroon hover:bg-maroon-deep text-ivory px-7 py-3.5 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
      >
        <MessageCircle className="w-4 h-4" />
        Enquire Now
      </button>
    </form>
  );
}
