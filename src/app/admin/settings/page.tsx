"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Save, Upload } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface ConfigFormState {
  propertyName: string;
  tagline: string;
  heroHeadline: string;
  heroSubcopy: string;
  heroImageUrl: string;
  aboutHeadline: string;
  aboutStory: string;
  philosophyText: string;
  architectureText: string;
  culturalText: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  houseRules: string;
  taxPercent: number;
  taxLabel: string;
  extraChargeLabel: string;
  extraChargeAmount: number;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  razorpayTestMode: boolean;
  hasEnvRazorpayKeys: boolean;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  customDomain: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  googleAnalyticsId: string;
  showDemoNotice: boolean;
}

interface RoomSummary {
  id: string;
  isDemoData: boolean;
  totalRooms: number;
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<ConfigFormState | null>(null);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [settingsRes, roomsRes] = await Promise.all([
      fetch("/api/admin/settings"),
      fetch("/api/admin/rooms"),
    ]);
    if (settingsRes.ok) {
      const d = await settingsRes.json();
      setForm(d.config);
    }
    if (roomsRes.ok) {
      const r = await roomsRes.json();
      setRooms(r.rooms || []);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const [settingsRes, roomsRes] = await Promise.all([
        fetch("/api/admin/settings"),
        fetch("/api/admin/rooms"),
      ]);
      if (cancelled) return;
      if (settingsRes.ok) {
        const d = await settingsRes.json();
        setForm(d.config);
      }
      if (roomsRes.ok) {
        const r = await roomsRes.json();
        setRooms(r.rooms || []);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleHeroUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !form) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", "Property Hero");
    fd.append("category", "Property Exterior");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.imageUrl) {
      setForm({ ...form, heroImageUrl: data.imageUrl });
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSavedMsg(null);
    setError(null);

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to save configuration");
    } else {
      setSavedMsg("Property settings and CMS content saved successfully.");
      await loadAll();
    }
    setSaving(false);
  }

  if (!form) {
    return (
      <AdminShell title="Owner Configuration Checklist & CMS">
        <p className="text-sm text-muted-ink">Loading configuration...</p>
      </AdminShell>
    );
  }

  const hasOfficialRooms = rooms.length > 0 && rooms.every((r) => !r.isDemoData);
  const checklist = [
    { label: "1. Official property name", done: Boolean(form.propertyName.trim()) },
    {
      label: "2. Complete address",
      done: Boolean(form.address.trim()) && !form.address.includes("Enter full address"),
    },
    { label: "3. Contact number", done: Boolean(form.phone.trim()) },
    { label: "4. WhatsApp number", done: Boolean(form.whatsappNumber.trim()) },
    { label: "5. Email address", done: Boolean(form.email.trim()) },
    { label: "6. Room categories (Rooms Tab)", done: hasOfficialRooms },
    { label: "7. Number of rooms (Rooms Tab)", done: hasOfficialRooms },
    { label: "8. Room rates (Rooms Tab)", done: hasOfficialRooms },
    { label: "9. Guest occupancy limits (Rooms Tab)", done: hasOfficialRooms },
    { label: "10. Amenities (Rooms Tab)", done: hasOfficialRooms },
    { label: "11. Check-in & check-out timings", done: Boolean(form.checkInTime && form.checkOutTime) },
    {
      label: "12. Cancellation policy",
      done: Boolean(form.cancellationPolicy.trim()) && !form.cancellationPolicy.startsWith("Configurable Policy"),
    },
    { label: "13. Tax information (GST %)", done: form.taxPercent >= 0 && Boolean(form.taxLabel.trim()) },
    {
      label: "14. Razorpay credentials",
      done: form.hasEnvRazorpayKeys || Boolean(form.razorpayKeyId && form.razorpayKeySecret),
    },
    {
      label: "15. Social media URLs",
      done: Boolean(form.instagramUrl || form.facebookUrl || form.youtubeUrl),
    },
    { label: "16. Custom domain", done: Boolean(form.customDomain.trim()) },
  ];
  const completedCount = checklist.filter((c) => c.done).length;

  return (
    <AdminShell title="Owner Configuration Checklist & CMS">
      <form onSubmit={handleSave} className="space-y-8">
        {/* 16-Item Checklist Progress */}
        <div className="p-6 bg-ivory-deep royal-frame rounded-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-serif text-2xl text-maroon font-semibold">
                Owner Go-Live Configuration Checklist
              </h2>
              <p className="text-xs text-muted-ink mt-0.5">
                {completedCount} of 16 items verified. Items 6–10 are managed in the{" "}
                <Link href="/admin/rooms" className="underline text-maroon font-semibold">
                  Rooms Tab
                </Link>
                .
              </p>
            </div>
            <span className="px-3 py-1 bg-maroon text-ivory rounded-sm text-xs font-semibold">
              {Math.round((completedCount / 16) * 100)}% Ready
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {checklist.map((item) => (
              <div
                key={item.label}
                className={`p-2.5 rounded-sm border flex items-center gap-2 ${
                  item.done
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-ivory border-sandstone text-charcoal"
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-gold-muted shrink-0" />
                )}
                <span className="truncate">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {savedMsg ? (
          <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-sm text-xs text-emerald-950 font-medium">
            {savedMsg}
          </div>
        ) : null}
        {error ? (
          <div className="p-3.5 bg-red-50 border border-red-300 rounded-sm text-xs text-red-900 font-medium">
            {error}
          </div>
        ) : null}

        {/* Contact, Address & Timings */}
        <div className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-4">
          <h3 className="font-serif text-2xl text-maroon font-semibold">
            Property Identity, Contact & Location
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                1. Official Property Name
              </label>
              <input
                type="text"
                value={form.propertyName}
                onChange={(e) => setForm({ ...form, propertyName: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Subtitle / Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-maroon mb-1">
              2. Complete Property Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                3. Contact Phone Number
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 ..."
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                4. WhatsApp Number (with Country Code)
              </label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="9198XXXXXXXX"
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                5. Official Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="reservations@..."
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                11a. Check-In Time
              </label>
              <input
                type="text"
                value={form.checkInTime}
                onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                11b. Check-Out Time
              </label>
              <input
                type="text"
                value={form.checkOutTime}
                onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
          </div>
        </div>

        {/* Policies, Taxes & Razorpay */}
        <div className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-4">
          <h3 className="font-serif text-2xl text-maroon font-semibold">
            Policies, Taxes & Razorpay Payments
          </h3>
          <div>
            <label className="block text-xs font-semibold uppercase text-maroon mb-1">
              12. Cancellation Policy
            </label>
            <textarea
              rows={2}
              value={form.cancellationPolicy}
              onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
              className="w-full p-3 bg-white border border-sandstone-dark rounded-sm text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                13a. Tax Percentage (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={40}
                value={form.taxPercent}
                onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                13b. Tax Label
              </label>
              <input
                type="text"
                value={form.taxLabel}
                onChange={(e) => setForm({ ...form, taxLabel: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Extra Charge Label (Optional)
              </label>
              <input
                type="text"
                value={form.extraChargeLabel}
                onChange={(e) => setForm({ ...form, extraChargeLabel: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Extra Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.extraChargeAmount}
                onChange={(e) => setForm({ ...form, extraChargeAmount: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-sandstone grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                14a. Razorpay Key ID
              </label>
              <input
                type="text"
                value={form.razorpayKeyId}
                onChange={(e) => setForm({ ...form, razorpayKeyId: e.target.value })}
                placeholder="rzp_test_..."
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                14b. Razorpay Key Secret (Owner Only)
              </label>
              <input
                type="password"
                value={form.razorpayKeySecret}
                onChange={(e) => setForm({ ...form, razorpayKeySecret: e.target.value })}
                placeholder="Stored securely on server"
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.razorpayTestMode}
                onChange={(e) => setForm({ ...form, razorpayTestMode: e.target.checked })}
              />
              <span>Razorpay Test Mode Active</span>
            </label>
          </div>
        </div>

        {/* Website CMS Copy, Socials, Domain & Maps */}
        <div className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-4">
          <h3 className="font-serif text-2xl text-maroon font-semibold">
            Website Content (CMS), Social Media & Domain
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Homepage Hero Headline
              </label>
              <input
                type="text"
                value={form.heroHeadline}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Hero Image Path & Upload
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.heroImageUrl}
                  onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
                  className="flex-1 h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
                <label className="h-10 px-3 inline-flex items-center gap-1.5 border border-maroon text-maroon rounded-sm text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    onChange={handleHeroUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-maroon mb-1">
              Homepage Supporting Copy
            </label>
            <textarea
              rows={2}
              value={form.heroSubcopy}
              onChange={(e) => setForm({ ...form, heroSubcopy: e.target.value })}
              className="w-full p-3 bg-white border border-sandstone-dark rounded-sm text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-maroon mb-1">
              About Pingaksh Story
            </label>
            <textarea
              rows={2}
              value={form.aboutStory}
              onChange={(e) => setForm({ ...form, aboutStory: e.target.value })}
              className="w-full p-3 bg-white border border-sandstone-dark rounded-sm text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                15a. Instagram URL
              </label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/..."
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                15b. Facebook URL
              </label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                16. Custom Domain
              </label>
              <input
                type="text"
                value={form.customDomain}
                onChange={(e) => setForm({ ...form, customDomain: e.target.value })}
                placeholder="https://pingakshstay.com"
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Google Maps Embed URL
              </label>
              <input
                type="text"
                value={form.googleMapsEmbedUrl}
                onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                Google Analytics 4 ID
              </label>
              <input
                type="text"
                value={form.googleAnalyticsId}
                onChange={(e) => setForm({ ...form, googleAnalyticsId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.showDemoNotice}
              onChange={(e) => setForm({ ...form, showDemoNotice: e.target.checked })}
            />
            <span>
              Show &ldquo;Sample / Configurable Setup Notice&rdquo; banner on public pages (uncheck once verified details are live)
            </span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-maroon hover:bg-maroon-deep disabled:opacity-60 text-ivory px-7 py-3.5 rounded-sm text-xs uppercase tracking-[0.16em] font-semibold shadow cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving Changes..." : "Save Configuration"}
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
