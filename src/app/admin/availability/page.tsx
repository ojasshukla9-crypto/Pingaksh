"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, CalendarX2, Tag } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatDisplayDate, formatINR, todayDateStr } from "@/lib/format";

interface RoomSimple {
  id: string;
  name: string;
  totalRooms: number;
  baseRate: number;
}

interface BlockedDateRow {
  id: string;
  date: string;
  blockedRooms: number;
  reason: string;
  roomCategory: { id: string; name: string } | null;
}

interface SeasonalRateRow {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  nightlyRate: number;
  minNights: number;
  roomCategory: { id: string; name: string };
}

export default function AdminAvailabilityPage() {
  const today = todayDateStr();
  const [rooms, setRooms] = useState<RoomSimple[]>([]);
  const [blocks, setBlocks] = useState<BlockedDateRow[]>([]);
  const [seasons, setSeasons] = useState<SeasonalRateRow[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Block form
  const [blockRoomId, setBlockRoomId] = useState("");
  const [blockStart, setBlockStart] = useState(today);
  const [blockEnd, setBlockEnd] = useState(today);
  const [blockedRoomsCount, setBlockedRoomsCount] = useState(999);
  const [blockReason, setBlockReason] = useState("Maintenance / Private Buyout");

  // Seasonal form
  const [seasonRoomId, setSeasonRoomId] = useState("");
  const [seasonName, setSeasonName] = useState("Winter Peak Season");
  const [seasonStart, setSeasonStart] = useState(today);
  const [seasonEnd, setSeasonEnd] = useState(today);
  const [seasonRate, setSeasonRate] = useState(6000);
  const [seasonMinNights, setSeasonMinNights] = useState(1);

  const loadData = useCallback(async () => {
    const res = await fetch("/api/admin/availability");
    if (res.ok) {
      const data = await res.json();
      setRooms(data.rooms || []);
      setBlocks(data.blockedDates || []);
      setSeasons(data.seasonalRates || []);
      if (data.rooms?.[0]?.id) {
        setSeasonRoomId((prev) => prev || data.rooms[0].id);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const res = await fetch("/api/admin/availability");
      if (!cancelled && res.ok) {
        const data = await res.json();
        setRooms(data.rooms || []);
        setBlocks(data.blockedDates || []);
        setSeasons(data.seasonalRates || []);
        if (data.rooms?.[0]?.id) {
          setSeasonRoomId((prev) => prev || data.rooms[0].id);
        }
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAddBlock(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "BLOCK_RANGE",
        roomCategoryId: blockRoomId || null,
        startDate: blockStart,
        endDate: blockEnd,
        blockedRooms: Number(blockedRoomsCount),
        reason: blockReason,
      }),
    });
    const data = await res.json();
    if (!res.ok) setFeedback(data.error || "Failed to block dates");
    else {
      setFeedback(`Blocked ${data.createdCount} date entry(s).`);
      await loadData();
    }
  }

  async function handleAddSeason(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "SEASONAL_RATE",
        roomCategoryId: seasonRoomId,
        name: seasonName,
        startDate: seasonStart,
        endDate: seasonEnd,
        nightlyRate: Number(seasonRate),
        minNights: Number(seasonMinNights),
      }),
    });
    const data = await res.json();
    if (!res.ok) setFeedback(data.error || "Failed to save seasonal rate");
    else {
      setFeedback(`Added seasonal rate "${seasonName}".`);
      await loadData();
    }
  }

  async function handleDelete(kind: "block" | "season", id: string) {
    await fetch(`/api/admin/availability?kind=${kind}&id=${id}`, { method: "DELETE" });
    await loadData();
  }

  return (
    <AdminShell title="Availability, Blocked Dates & Seasonal Rates">
      <div className="space-y-8">
        {feedback ? (
          <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-sm text-xs text-emerald-950">
            {feedback}
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Block Dates Form */}
          <form
            onSubmit={handleAddBlock}
            className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-4"
          >
            <h2 className="font-serif text-2xl text-maroon font-semibold flex items-center gap-2">
              <CalendarX2 className="w-5 h-5 text-gold-muted" />
              Block Dates / Adjust Inventory
            </h2>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1">
                Scope
              </label>
              <select
                value={blockRoomId}
                onChange={(e) => setBlockRoomId(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              >
                <option value="">Entire Property (All Categories)</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.totalRooms} rooms)
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={blockStart}
                  onChange={(e) => setBlockStart(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={blockEnd}
                  onChange={(e) => setBlockEnd(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Rooms to Block (999 = all)
                </label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={blockedRoomsCount}
                  onChange={(e) => setBlockedRoomsCount(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Reason
                </label>
                <input
                  type="text"
                  required
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-maroon hover:bg-maroon-deep text-ivory rounded-sm text-xs uppercase tracking-wider font-semibold cursor-pointer"
            >
              Block Selected Dates
            </button>
          </form>

          {/* Seasonal Rates Form */}
          <form
            onSubmit={handleAddSeason}
            className="p-6 bg-ivory-deep royal-frame rounded-sm space-y-4"
          >
            <h2 className="font-serif text-2xl text-maroon font-semibold flex items-center gap-2">
              <Tag className="w-5 h-5 text-gold-muted" />
              Seasonal Rates & Min Nights
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Room Category
                </label>
                <select
                  required
                  value={seasonRoomId}
                  onChange={(e) => setSeasonRoomId(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Base {formatINR(r.baseRate)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Season / Offer Name
                </label>
                <input
                  type="text"
                  required
                  value={seasonName}
                  onChange={(e) => setSeasonName(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={seasonStart}
                  onChange={(e) => setSeasonStart(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={seasonEnd}
                  onChange={(e) => setSeasonEnd(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Seasonal Nightly Rate (₹)
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={seasonRate}
                  onChange={(e) => setSeasonRate(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-maroon mb-1">
                  Minimum Nights
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={seasonMinNights}
                  onChange={(e) => setSeasonMinNights(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-maroon hover:bg-maroon-deep text-ivory rounded-sm text-xs uppercase tracking-wider font-semibold cursor-pointer"
            >
              Add Seasonal Rule
            </button>
          </form>
        </div>

        {/* Active Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-ivory-deep royal-frame rounded-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sandstone font-serif text-xl text-maroon font-semibold">
              Blocked Dates ({blocks.length})
            </div>
            <div className="divide-y divide-sandstone/60 max-h-96 overflow-y-auto text-sm">
              {blocks.length === 0 ? (
                <p className="p-5 text-muted-ink">No dates are currently blocked.</p>
              ) : (
                blocks.map((b) => (
                  <div key={b.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-charcoal">
                        {formatDisplayDate(b.date)} ·{" "}
                        {b.roomCategory?.name || "All Categories"}
                      </p>
                      <p className="text-xs text-muted-ink">
                        Blocked: {b.blockedRooms >= 999 ? "All rooms" : `${b.blockedRooms} room(s)`} — {b.reason}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete("block", b.id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-ivory-deep royal-frame rounded-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-sandstone font-serif text-xl text-maroon font-semibold">
              Seasonal Rates ({seasons.length})
            </div>
            <div className="divide-y divide-sandstone/60 max-h-96 overflow-y-auto text-sm">
              {seasons.length === 0 ? (
                <p className="p-5 text-muted-ink">No seasonal overrides active.</p>
              ) : (
                seasons.map((s) => (
                  <div key={s.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-charcoal">
                        {s.name} · {formatINR(s.nightlyRate)}/night
                      </p>
                      <p className="text-xs text-muted-ink">
                        {s.roomCategory.name} · {formatDisplayDate(s.startDate)} to{" "}
                        {formatDisplayDate(s.endDate)} · Min {s.minNights} night(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete("season", s.id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
