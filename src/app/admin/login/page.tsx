"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("owner@pingaksh.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-ivory-deep royal-frame rounded-sm p-7 sm:p-9">
        <div className="text-center mb-7">
          <Image
            src="/images/logo.png"
            alt="Pingaksh – A Boutique Stay"
            width={200}
            height={97}
            priority
            className="h-16 w-auto mx-auto object-contain"
          />
          <p className="text-xs uppercase tracking-[0.26em] text-gold-muted mt-3">
            Property Management Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-maroon mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-11 px-3 bg-white border border-sandstone-dark rounded-sm text-sm focus:outline-none focus:border-maroon"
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
            className="w-full h-11 bg-maroon hover:bg-maroon-deep disabled:opacity-60 text-ivory text-xs uppercase tracking-[0.16em] font-semibold rounded-sm transition-colors cursor-pointer"
          >
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-sandstone text-xs text-muted-ink space-y-1">
          <p className="font-semibold text-charcoal">Initial Seeded Accounts (Change in production):</p>
          <p>Owner: <code>owner@pingaksh.com</code> / <code>Pingaksh@2026</code></p>
          <p>Manager: <code>manager@pingaksh.com</code> / <code>Manager@2026</code></p>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-maroon font-semibold hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Pingaksh Website
          </Link>
        </div>
      </div>
    </div>
  );
}
