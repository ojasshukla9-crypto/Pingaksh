"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";

interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  checkIn: string | null;
  checkOut: string | null;
  guests: number | null;
  status: string;
  createdAt: string;
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/enquiries");
    if (res.ok) {
      const data = await res.json();
      setEnquiries(data.enquiries || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const res = await fetch("/api/admin/enquiries");
      if (!cancelled && res.ok) {
        const data = await res.json();
        setEnquiries(data.enquiries || []);
      }
      if (!cancelled) setLoading(false);
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  async function updateStatus(id: string, status: "NEW" | "CONTACTED" | "RESOLVED") {
    await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  return (
    <AdminShell title="Guest Enquiries">
      <div className="bg-ivory-deep royal-frame rounded-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-muted-ink">Loading enquiries...</p>
        ) : enquiries.length === 0 ? (
          <p className="p-6 text-sm text-muted-ink">No guest enquiries submitted yet.</p>
        ) : (
          <div className="divide-y divide-sandstone/70">
            {enquiries.map((q) => (
              <div key={q.id} className="p-6 flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] uppercase font-semibold rounded-sm bg-sandstone text-maroon">
                      {q.status}
                    </span>
                    <h3 className="font-serif text-xl text-maroon font-semibold">{q.subject}</h3>
                  </div>
                  <p className="text-xs text-muted-ink">
                    From <strong>{q.name}</strong> · {q.phone} · {q.email}
                  </p>
                  {q.checkIn || q.checkOut || q.guests ? (
                    <p className="text-xs text-gold-muted">
                      Dates: {q.checkIn || "—"} to {q.checkOut || "—"} · Guests: {q.guests ?? "—"}
                    </p>
                  ) : null}
                  <p className="text-sm text-charcoal pt-1">{q.message}</p>
                </div>

                <div className="flex sm:flex-col gap-2 shrink-0">
                  {(["NEW", "CONTACTED", "RESOLVED"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateStatus(q.id, s)}
                      className={`px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer ${
                        q.status === s
                          ? "bg-maroon text-ivory"
                          : "border border-sandstone-dark text-charcoal hover:border-maroon"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
