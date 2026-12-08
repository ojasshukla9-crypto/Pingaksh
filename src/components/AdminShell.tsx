"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  BedDouble,
  CalendarX2,
  MessageSquare,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/rooms", label: "Rooms", icon: BedDouble },
  { href: "/admin/availability", label: "Availability & Rates", icon: CalendarX2 },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/settings", label: "Owner Checklist & CMS", icon: Settings },
];

export function AdminShell({
  children,
  user,
  title,
}: {
  children: React.ReactNode;
  user?: { name: string; email: string; role: string } | null;
  title: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenu, setMobileMenu] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col lg:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-maroon text-ivory border-r border-gold/30 shrink-0">
        <div className="p-5 border-b border-gold/25">
          <div className="bg-ivory px-3 py-2 rounded-sm border border-gold/40 inline-block">
            <Image
              src="/images/logo.png"
              alt="Pingaksh – A Boutique Stay"
              width={160}
              height={78}
              className="h-12 w-auto object-contain"
            />
          </div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-sandstone mt-2.5">
            Admin Console
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-sm transition-colors ${
                  active
                    ? "bg-ivory text-maroon font-semibold shadow-sm"
                    : "text-ivory/85 hover:bg-maroon-deep hover:text-sandstone"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gold/25 space-y-3 text-xs">
          {user ? (
            <div className="px-2">
              <p className="font-semibold text-ivory truncate">{user.name}</p>
              <p className="text-sandstone/80 truncate">{user.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 bg-maroon-deep border border-gold/30 rounded-sm text-[10px] uppercase tracking-wider text-sandstone">
                Role: {user.role}
              </span>
            </div>
          ) : null}

          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 w-full py-2 border border-gold/35 text-sandstone hover:bg-maroon-deep rounded-sm transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Website
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 bg-charcoal/50 hover:bg-charcoal text-ivory rounded-sm transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Topbar */}
      <div className="lg:hidden bg-maroon text-ivory px-4 py-3 flex items-center justify-between border-b border-gold/30">
        <div>
          <p className="font-display text-base tracking-[0.2em]">PINGAKSH ADMIN</p>
          <p className="text-[11px] text-sandstone">{title}</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu((v) => !v)}
          className="p-2 border border-gold/35 rounded-sm"
          aria-label="Toggle admin navigation"
        >
          {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenu ? (
        <div className="lg:hidden bg-maroon-deep text-ivory px-4 py-4 space-y-2 border-b border-gold/30">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenu(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-sm text-sm hover:bg-maroon"
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="pt-2 border-t border-gold/25 flex items-center justify-between gap-3">
            <Link
              href="/"
              target="_blank"
              className="text-xs text-sandstone underline"
            >
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs px-3 py-1.5 bg-charcoal text-ivory rounded-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="hidden lg:flex items-center justify-between px-8 py-5 bg-ivory-deep border-b border-gold/25">
          <h1 className="font-serif text-3xl text-maroon font-semibold">{title}</h1>
          <Link
            href="/book"
            target="_blank"
            className="text-xs uppercase tracking-[0.15em] font-semibold text-maroon hover:underline"
          >
            Test Live Booking Engine →
          </Link>
        </header>
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
