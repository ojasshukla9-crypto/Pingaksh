"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject: "Stay Enquiry",
          message,
          checkIn: checkIn || undefined,
          checkOut: checkOut || undefined,
          guests: guests ? Number(guests) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not send your enquiry");
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setCheckIn("");
      setCheckOut("");
      setGuests("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="p-8 bg-ivory-deep royal-frame rounded-sm text-center">
        <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
        <h3 className="font-serif text-2xl text-maroon font-semibold">
          Thank You for Your Enquiry
        </h3>
        <p className="mt-2 text-sm text-muted-ink max-w-md mx-auto">
          Your message has been saved with our hospitality desk. We will respond shortly via your provided phone or email.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-6 px-5 py-2.5 bg-maroon text-ivory text-xs uppercase tracking-[0.14em] font-semibold rounded-sm cursor-pointer"
        >
          Send Another Enquiry
        </button>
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
          Planning a stay at Pingaksh? Whether you have questions about room preferences, group bookings or arrival arrangements, share your details and our team will be happy to assist.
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5 whitespace-nowrap">
            Check-In Date
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5 whitespace-nowrap">
            Check-Out Date
          </label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5 whitespace-nowrap">
            Number of Guests
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            placeholder="e.g. 2"
            className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
          Your Message *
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
        disabled={loading}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-maroon hover:bg-maroon-deep disabled:opacity-60 text-ivory px-7 py-3.5 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {loading ? "Sending..." : "Send Enquiry"}
      </button>
    </form>
  );
}
