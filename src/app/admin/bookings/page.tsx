"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Search, RefreshCw } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatDisplayDate, formatINR } from "@/lib/format";

interface BookingRecord {
  id: string;
  bookingRef: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomsCount: number;
  adults: number;
  children: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  baseAmount: number;
  taxAmount: number;
  totalAmount: number;
  bookingMethod: string;
  status: string;
  paymentStatus: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  adminNotes: string;
  roomCategory: { id: string; name: string };
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search.trim()) qs.set("search", search.trim());
    if (status !== "ALL") qs.set("status", status);
    if (fromDate) qs.set("fromDate", fromDate);
    if (toDate) qs.set("toDate", toDate);

    const res = await fetch(`/api/admin/bookings?${qs.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings || []);
    }
    setLoading(false);
  }, [search, status, fromDate, toDate]);

  useEffect(() => {
    let cancelled = false;
    async function fetchFiltered() {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status !== "ALL") qs.set("status", status);
      if (fromDate) qs.set("fromDate", fromDate);
      if (toDate) qs.set("toDate", toDate);

      const res = await fetch(`/api/admin/bookings?${qs.toString()}`);
      if (!cancelled && res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
      if (!cancelled) setLoading(false);
    }
    void fetchFiltered();
    return () => {
      cancelled = true;
    };
  }, [search, status, fromDate, toDate]);

  async function updateStatus(id: string, nextStatus: string, nextPaymentStatus?: string) {
    setUpdatingId(id);
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        ...(nextPaymentStatus ? { paymentStatus: nextPaymentStatus } : {}),
      }),
    });
    if (res.ok) {
      await loadBookings();
    }
    setUpdatingId(null);
  }

  return (
    <AdminShell title="Booking Management">
      <div className="space-y-6">
        {/* Filters & Export */}
        <div className="p-5 bg-ivory-deep royal-frame rounded-sm flex flex-wrap gap-3 items-end justify-between">
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-maroon font-semibold mb-1">
                Search Ref / Guest
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-muted-ink absolute left-3 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="PNG-..., name, phone"
                  className="h-10 pl-9 pr-3 bg-white border border-sandstone-dark rounded-sm text-sm w-56"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-maroon font-semibold mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING_ENQUIRY">Pending Enquiry</option>
                <option value="PENDING_PAYMENT">Pending Payment</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="CHECKED_IN">Checked In</option>
                <option value="CHECKED_OUT">Checked Out</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-maroon font-semibold mb-1">
                Check-In From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-maroon font-semibold mb-1">
                Check-In To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-10 px-3 bg-white border border-sandstone-dark rounded-sm text-sm"
              />
            </div>

            <button
              type="button"
              onClick={loadBookings}
              className="h-10 px-4 bg-maroon text-ivory rounded-sm text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Filter
            </button>
          </div>

          <button
            type="button"
            onClick={async () => {
              const res = await fetch("/api/admin/bookings/export");
              if (!res.ok) return;
              const blob = await res.blob();
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "pingaksh-bookings.csv";
              document.body.appendChild(link);
              link.click();
              link.remove();
              URL.revokeObjectURL(url);
            }}
            className="h-10 px-4 border border-maroon text-maroon hover:bg-maroon hover:text-ivory rounded-sm text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        {/* Bookings Table */}
        <div className="bg-ivory-deep royal-frame rounded-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-sandstone/45 text-[11px] uppercase tracking-wider text-charcoal">
                <tr>
                  <th className="px-4 py-3">Booking Ref</th>
                  <th className="px-4 py-3">Guest Details</th>
                  <th className="px-4 py-3">Stay & Room</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone/60">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted-ink">
                      Loading bookings...
                    </td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted-ink">
                      No matching bookings found.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} className="align-top hover:bg-ivory/60">
                      <td className="px-4 py-4">
                        <p className="font-mono font-bold text-maroon text-xs">{b.bookingRef}</p>
                        <p className="text-[11px] text-muted-ink mt-0.5">{b.bookingMethod}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-charcoal">{b.guestName}</p>
                        <p className="text-xs text-muted-ink">{b.guestPhone}</p>
                        <p className="text-xs text-muted-ink">{b.guestEmail}</p>
                        {b.specialRequests ? (
                          <p className="text-[11px] text-maroon/80 mt-1 italic">
                            Note: {b.specialRequests}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-charcoal">{b.roomCategory.name}</p>
                        <p className="text-xs text-muted-ink">
                          {formatDisplayDate(b.checkIn)} → {formatDisplayDate(b.checkOut)} ({b.nights}n)
                        </p>
                        <p className="text-xs text-muted-ink">
                          {b.roomsCount} room(s) · {b.adults}A {b.children}C
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-charcoal">{formatINR(b.totalAmount)}</p>
                        <p className="text-[11px] text-muted-ink">
                          Payment: <strong>{b.paymentStatus}</strong>
                        </p>
                        {b.razorpayPaymentId ? (
                          <p className="text-[10px] font-mono text-emerald-800 mt-0.5">
                            {b.razorpayPaymentId}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-sm text-[11px] font-semibold uppercase ${
                            b.status === "CONFIRMED" || b.status === "CHECKED_IN"
                              ? "bg-emerald-100 text-emerald-900"
                              : b.status === "CANCELLED"
                              ? "bg-red-100 text-red-900"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {b.status !== "CONFIRMED" && b.status !== "CANCELLED" ? (
                            <button
                              type="button"
                              disabled={updatingId === b.id}
                              onClick={() => updateStatus(b.id, "CONFIRMED")}
                              className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-sm text-[11px] font-semibold cursor-pointer"
                            >
                              Confirm
                            </button>
                          ) : null}
                          {b.status === "CONFIRMED" ? (
                            <button
                              type="button"
                              disabled={updatingId === b.id}
                              onClick={() => updateStatus(b.id, "CHECKED_IN")}
                              className="px-2.5 py-1 bg-maroon text-ivory rounded-sm text-[11px] font-semibold cursor-pointer"
                            >
                              Check In
                            </button>
                          ) : null}
                          {b.status === "CHECKED_IN" ? (
                            <button
                              type="button"
                              disabled={updatingId === b.id}
                              onClick={() => updateStatus(b.id, "CHECKED_OUT", "PAID")}
                              className="px-2.5 py-1 bg-charcoal text-ivory rounded-sm text-[11px] font-semibold cursor-pointer"
                            >
                              Check Out
                            </button>
                          ) : null}
                          {b.status !== "CANCELLED" && b.status !== "CHECKED_OUT" ? (
                            <button
                              type="button"
                              disabled={updatingId === b.id}
                              onClick={() => updateStatus(b.id, "CANCELLED")}
                              className="px-2.5 py-1 border border-red-700 text-red-700 hover:bg-red-50 rounded-sm text-[11px] font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
