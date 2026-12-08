"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, Upload, Check, X } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatINR, safeJsonParse } from "@/lib/format";

interface RoomRecord {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  totalRooms: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedConfig: string;
  roomSizeSqFt: number | null;
  baseRate: number;
  amenitiesJson: string;
  imagesJson: string;
  isFeatured: boolean;
  isActive: boolean;
  isDemoData: boolean;
  sortOrder: number;
}

const PROPERTY_PRESET_IMAGES = [
  "/images/property/bedroom-mandala.webp",
  "/images/property/bedroom-botanical.webp",
  "/images/property/interiors-chandelier.webp",
  "/images/property/interiors-paintings-console.webp",
  "/images/property/dining-hall.webp",
  "/images/property/lounge-conservatory-day.webp",
  "/images/property/courtyard-corridor.webp",
  "/images/property/rooftop-sunset.webp",
];

const emptyForm = {
  id: "",
  name: "",
  slug: "",
  subtitle: "",
  description: "",
  totalRooms: 2,
  maxAdults: 2,
  maxChildren: 1,
  maxOccupancy: 3,
  bedConfig: "1 Queen Bed",
  roomSizeSqFt: "260",
  baseRate: 4500,
  amenitiesText: "Split Air Conditioning, Attached Private Bathroom, Fresh Linens & Towels",
  images: ["/images/property/bedroom-mandala.webp"] as string[],
  isFeatured: true,
  isActive: true,
  isDemoData: false,
  sortOrder: 0,
};

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/rooms");
    if (res.ok) {
      const data = await res.json();
      setRooms(data.rooms || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const res = await fetch("/api/admin/rooms");
      if (!cancelled && res.ok) {
        const data = await res.json();
        setRooms(data.rooms || []);
      }
      if (!cancelled) setLoading(false);
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  function openNew() {
    setForm(emptyForm);
    setFormOpen(true);
    setMessage(null);
  }

  function openEdit(r: RoomRecord) {
    const amenities = safeJsonParse<string[]>(r.amenitiesJson, []);
    const images = safeJsonParse<string[]>(r.imagesJson, []);
    setForm({
      id: r.id,
      name: r.name,
      slug: r.slug,
      subtitle: r.subtitle,
      description: r.description,
      totalRooms: r.totalRooms,
      maxAdults: r.maxAdults,
      maxChildren: r.maxChildren,
      maxOccupancy: r.maxOccupancy,
      bedConfig: r.bedConfig,
      roomSizeSqFt: r.roomSizeSqFt ? String(r.roomSizeSqFt) : "",
      baseRate: r.baseRate,
      amenitiesText: amenities.join(", "),
      images: images.length > 0 ? images : ["/images/property/bedroom-mandala.webp"],
      isFeatured: r.isFeatured,
      isActive: r.isActive,
      isDemoData: r.isDemoData,
      sortOrder: r.sortOrder,
    });
    setFormOpen(true);
    setMessage(null);
  }

  async function handleUploadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", form.name || "Guest Room");
    fd.append("category", "Bedrooms");
    fd.append("addToGallery", "true");

    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.imageUrl) {
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, data.imageUrl],
      }));
    } else {
      setMessage(data.error || "Upload failed");
    }
    setUploading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      name: form.name,
      slug:
        form.slug ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      subtitle: form.subtitle,
      description: form.description,
      totalRooms: Number(form.totalRooms),
      maxAdults: Number(form.maxAdults),
      maxChildren: Number(form.maxChildren),
      maxOccupancy: Number(form.maxOccupancy),
      bedConfig: form.bedConfig,
      roomSizeSqFt: form.roomSizeSqFt ? Number(form.roomSizeSqFt) : null,
      baseRate: Number(form.baseRate),
      amenities: form.amenitiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      images: form.images,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      isDemoData: form.isDemoData,
      sortOrder: Number(form.sortOrder),
    };

    const url = form.id ? `/api/admin/rooms/${form.id}` : "/api/admin/rooms";
    const method = form.id ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not save room");
    } else {
      setFormOpen(false);
      await loadRooms();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete or deactivate this room category?")) return;
    const res = await fetch(`/api/admin/rooms/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.message) setMessage(data.message);
    await loadRooms();
  }

  return (
    <AdminShell title="Room Management">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-ink">
            Configure official room categories, room counts, occupancy limits, rates, amenities, and photographs.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 bg-maroon hover:bg-maroon-deep text-ivory px-5 py-2.5 rounded-sm text-xs uppercase tracking-wider font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Room Category
          </button>
        </div>

        {message ? (
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-sm text-xs text-amber-950">
            {message}
          </div>
        ) : null}

        {formOpen ? (
          <form
            onSubmit={handleSave}
            className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-5"
          >
            <div className="flex items-center justify-between border-b border-sandstone pb-3">
              <h2 className="font-serif text-2xl text-maroon font-semibold">
                {form.id ? "Edit Room Category" : "New Room Category"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 text-muted-ink hover:text-maroon cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  Room Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="e.g. mandala-suite"
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  Subtitle / Badge
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-maroon mb-1">
                  Total Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.totalRooms}
                  onChange={(e) => setForm({ ...form, totalRooms: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-maroon mb-1">
                  Nightly Rate (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.baseRate}
                  onChange={(e) => setForm({ ...form, baseRate: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-maroon mb-1">
                  Max Adults
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.maxAdults}
                  onChange={(e) => setForm({ ...form, maxAdults: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-maroon mb-1">
                  Max Children
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.maxChildren}
                  onChange={(e) => setForm({ ...form, maxChildren: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-maroon mb-1">
                  Max Occupancy
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.maxOccupancy}
                  onChange={(e) => setForm({ ...form, maxOccupancy: Number(e.target.value) })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-maroon mb-1">
                  Sq. Ft.
                </label>
                <input
                  type="number"
                  value={form.roomSizeSqFt}
                  onChange={(e) => setForm({ ...form, roomSizeSqFt: e.target.value })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  Bed Configuration
                </label>
                <input
                  type="text"
                  value={form.bedConfig}
                  onChange={(e) => setForm({ ...form, bedConfig: e.target.value })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.amenitiesText}
                  onChange={(e) => setForm({ ...form, amenitiesText: e.target.value })}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>

            {/* Photos Upload & Selector */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-maroon">
                  Room Photographs ({form.images.length} selected)
                </label>
                <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-ivory border border-maroon text-maroon rounded-sm text-xs font-semibold cursor-pointer hover:bg-sandstone/40">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload New Photo"}
                  <input
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    onChange={handleUploadFile}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {PROPERTY_PRESET_IMAGES.map((imgUrl) => {
                  const selected = form.images.includes(imgUrl);
                  return (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: selected
                            ? prev.images.filter((u) => u !== imgUrl)
                            : [...prev.images, imgUrl],
                        }))
                      }
                      className={`relative w-20 h-16 rounded-sm overflow-hidden border-2 cursor-pointer ${
                        selected ? "border-maroon" : "border-transparent opacity-60"
                      }`}
                    >
                      <Image src={imgUrl} alt="Property" fill sizes="80px" className="object-cover" />
                      {selected ? (
                        <span className="absolute top-1 right-1 bg-maroon text-ivory rounded-full p-0.5">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Active on Public Website</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Featured on Homepage</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDemoData}
                  onChange={(e) => setForm({ ...form, isDemoData: e.target.checked })}
                />
                <span>Mark as Sample/Configurable Data</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-maroon hover:bg-maroon-deep text-ivory rounded-sm text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                {saving ? "Saving..." : "Save Room Category"}
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-5 py-2.5 border border-sandstone-dark rounded-sm text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : null}

        {/* Existing Rooms List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <p className="text-sm text-muted-ink">Loading rooms...</p>
          ) : (
            rooms.map((r) => {
              const images = safeJsonParse<string[]>(r.imagesJson, []);
              return (
                <div
                  key={r.id}
                  className="bg-ivory-deep royal-frame rounded-sm overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] bg-sandstone/40">
                      <Image
                        src={images[0] || "/images/property/bedroom-mandala.webp"}
                        alt={r.name}
                        fill
                        sizes="500px"
                        className="object-cover"
                      />
                      <div className="absolute top-3 right-3 flex gap-1.5">
                        <span
                          className={`px-2 py-0.5 text-[10px] uppercase font-semibold rounded-sm ${
                            r.isActive
                              ? "bg-emerald-700 text-white"
                              : "bg-charcoal text-ivory"
                          }`}
                        >
                          {r.isActive ? "Active" : "Inactive"}
                        </span>
                        {r.isDemoData ? (
                          <span className="px-2 py-0.5 text-[10px] uppercase font-semibold rounded-sm bg-amber-100 text-amber-950">
                            Sample Data
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h3 className="font-serif text-2xl text-maroon font-semibold">
                            {r.name}
                          </h3>
                          <p className="text-xs text-muted-ink">
                            Inventory: {r.totalRooms} rooms · Max {r.maxOccupancy} guests · {r.bedConfig}
                          </p>
                        </div>
                        <p className="font-serif text-xl font-bold text-charcoal">
                          {formatINR(r.baseRate)}
                        </p>
                      </div>
                      <p className="mt-2.5 text-xs text-muted-ink line-clamp-3">
                        {r.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-2 border-t border-sandstone/70 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-maroon text-maroon hover:bg-maroon hover:text-ivory rounded-sm text-xs font-semibold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-700 text-red-700 hover:bg-red-50 rounded-sm text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AdminShell>
  );
}
