import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarCheck,
  LogIn,
  LogOut,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  ClipboardList,
} from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addDaysDateStr, formatDisplayDate, formatINR, todayDateStr } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const today = todayDateStr();
  const nextWeek = addDaysDateStr(today, 7);

  const [
    totalBookings,
    todaysArrivals,
    upcomingCheckIns,
    upcomingCheckOuts,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    newEnquiries,
    revenueRows,
    recentBookings,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({
      where: { checkIn: today, status: { in: ["CONFIRMED", "CHECKED_IN"] } },
    }),
    prisma.booking.count({
      where: {
        checkIn: { gte: today, lte: nextWeek },
        status: { in: ["CONFIRMED", "PENDING_ENQUIRY"] },
      },
    }),
    prisma.booking.count({
      where: {
        checkOut: { gte: today, lte: nextWeek },
        status: { in: ["CONFIRMED", "CHECKED_IN"] },
      },
    }),
    prisma.booking.count({
      where: { status: { in: ["PENDING_ENQUIRY", "PENDING_PAYMENT"] } },
    }),
    prisma.booking.count({
      where: { status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] } },
    }),
    prisma.booking.count({ where: { status: "CANCELLED" } }),
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.booking.findMany({
      where: { status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] } },
      select: { totalAmount: true, paymentStatus: true },
    }),
    prisma.booking.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { roomCategory: { select: { name: true } } },
    }),
  ]);

  const confirmedRevenue = revenueRows.reduce((s, r) => s + r.totalAmount, 0);
  const paidOnline = revenueRows
    .filter((r) => r.paymentStatus === "PAID")
    .reduce((s, r) => s + r.totalAmount, 0);

  const kpis = [
    { label: "Total Bookings", value: String(totalBookings), icon: CalendarCheck },
    { label: "Today's Arrivals", value: String(todaysArrivals), icon: LogIn },
    { label: "Upcoming Check-Ins (7d)", value: String(upcomingCheckIns), icon: Clock },
    { label: "Upcoming Check-Outs (7d)", value: String(upcomingCheckOuts), icon: LogOut },
    {
      label: "Pending Enquiries",
      value: String(pendingBookings + newEnquiries),
      icon: ClipboardList,
    },
    { label: "Confirmed Stays", value: String(confirmedBookings), icon: CheckCircle2 },
    { label: "Cancelled Bookings", value: String(cancelledBookings), icon: XCircle },
    {
      label: "Confirmed Revenue",
      value: formatINR(confirmedRevenue),
      sub: `Online Paid: ${formatINR(paidOnline)}`,
      icon: IndianRupee,
    },
  ];

  return (
    <AdminShell user={session} title="Dashboard Overview">
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="p-5 bg-ivory-deep royal-frame rounded-sm flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted-ink font-semibold">
                  {k.label}
                </p>
                <p className="mt-2 font-serif text-3xl text-maroon font-bold">{k.value}</p>
                {k.sub ? <p className="text-xs text-muted-ink mt-1">{k.sub}</p> : null}
              </div>
              <k.icon className="w-5 h-5 text-gold-muted shrink-0" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-ivory-deep royal-frame rounded-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-sandstone flex items-center justify-between">
              <h2 className="font-serif text-2xl text-maroon font-semibold">
                Recent Bookings
              </h2>
              <Link
                href="/admin/bookings"
                className="text-xs uppercase tracking-wider font-semibold text-maroon hover:underline"
              >
                Manage All →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-sandstone/40 text-charcoal uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Guest</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sandstone/60">
                  {recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-ink">
                        No bookings recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-ivory/60">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-maroon">
                          {b.bookingRef}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-charcoal">{b.guestName}</p>
                          <p className="text-xs text-muted-ink">{b.roomCategory.name}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-ink">
                          {formatDisplayDate(b.checkIn)} – {formatDisplayDate(b.checkOut)}
                        </td>
                        <td className="px-4 py-3 font-semibold">{formatINR(b.totalAmount)}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-sm bg-sandstone text-charcoal text-[11px] font-semibold">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-ivory-deep royal-frame rounded-sm p-6 space-y-4">
            <h2 className="font-serif text-2xl text-maroon font-semibold">
              Quick Actions
            </h2>
            <div className="space-y-2.5 text-sm">
              <Link
                href="/admin/settings"
                className="block p-3.5 bg-ivory border border-gold/35 hover:border-maroon rounded-sm transition-colors"
              >
                <p className="font-semibold text-maroon">Owner Configuration Checklist</p>
                <p className="text-xs text-muted-ink mt-0.5">
                  Set official address, WhatsApp number, taxes, Razorpay keys, & policies.
                </p>
              </Link>
              <Link
                href="/admin/rooms"
                className="block p-3.5 bg-ivory border border-gold/35 hover:border-maroon rounded-sm transition-colors"
              >
                <p className="font-semibold text-maroon">Manage Rooms & Rates</p>
                <p className="text-xs text-muted-ink mt-0.5">
                  Update inventory counts, nightly rates, amenities, and room photos.
                </p>
              </Link>
              <Link
                href="/admin/availability"
                className="block p-3.5 bg-ivory border border-gold/35 hover:border-maroon rounded-sm transition-colors"
              >
                <p className="font-semibold text-maroon">Block Dates & Seasonal Rates</p>
                <p className="text-xs text-muted-ink mt-0.5">
                  Prevent bookings on maintenance dates or apply peak-season pricing.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
