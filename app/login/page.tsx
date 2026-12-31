"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  UserPlus,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GoogleIcon } from "@/components/ui/GoogleIcon";
import { useAuthWishlist } from "@/components/providers/AuthWishlistProvider";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth } = useAuthWishlist();

  const urlError = searchParams.get("error");
  const resetDone = searchParams.get("reset") === "success";
  const nextPath = searchParams.get("next") || "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    urlError ? `Sign-in could not be completed (${urlError}). Please try again.` : ""
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }
      await refreshAuth();
      router.push(nextPath.startsWith("/") ? nextPath : "/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
        <div className="flex flex-col items-center text-center mb-6">
          <BrandLogo variant="light" size="lg" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800 border border-rose-100">
            <ShieldCheck className="h-3.5 w-3.5" />
            Customer &amp; Contractor Account
          </div>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
            Sign in to Build 11
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Access your unique Customer ID, liked products &amp; live delivery tracking.
          </p>
        </div>

        {resetDone && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Password updated! Sign in with your new password below.</span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Google Sign-In */}
        <a
          href="/api/auth/google?target=store"
          className="w-full inline-flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 hover:border-slate-300 transition shadow-xs"
        >
          <GoogleIcon className="h-4 w-4" />
          Continue with Google
        </a>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            or sign in with email
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-rose-700 focus:bg-white focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-rose-800 hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-10 py-2.5 text-sm text-slate-900 focus:border-rose-700 focus:bg-white focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-800 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-rose-900 disabled:opacity-60 transition cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* New User CTA */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
          <p className="text-xs text-slate-600">
            New to Build 11?{" "}
            <Link
              href="/register"
              className="inline-flex items-center gap-1 font-bold text-rose-800 hover:underline"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Create New Account
            </Link>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
          <Link href="/" className="hover:text-rose-800 font-semibold">
            ← Back to Store
          </Link>
          <Link href="/admin/login" className="hover:text-rose-800 font-semibold">
            Admin Login →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginInner />
    </Suspense>
  );
}
