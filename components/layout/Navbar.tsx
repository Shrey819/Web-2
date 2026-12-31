"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Search,
  Menu,
  X,
  MessageCircle,
  MapPin,
  ChevronDown,
  User,
  LogOut,
  Heart,
} from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import type { Category } from "@/types/catalog";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuthWishlist } from "@/components/providers/AuthWishlistProvider";

export function Navbar() {
  const router = useRouter();
  const { user, wishlistSlugs, logout } = useAuthWishlist();
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  useEffect(() => {
    fetch("/api/catalog/meta", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.categories) && d.categories.length > 0) {
          setCategories(d.categories);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    router.refresh();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/products");
    } else {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top announcement strip */}
      <div className="bg-rose-900 text-rose-50 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium tracking-wide">
            Build 11 by <span className="font-bold text-white">Matel Group</span> — All-India Dream Home Hardware &amp; Smart Models
          </p>
          <div className="hidden sm:flex items-center gap-4 text-rose-100">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              Rajkot (Matel &amp; IQ Hardware) • Ahmedabad
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="shrink-0" aria-label="Build 11 by Matel Group Home">
          <BrandLogo variant="light" size="md" />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
          <Link href="/" className="hover:text-rose-800 transition">
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCatOpen(true)}
            onMouseLeave={() => setCatOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              className="inline-flex items-center gap-1 hover:text-rose-800 transition py-2"
            >
              Categories
              <ChevronDown className="h-4 w-4" />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/products?category=${cat.slug}`}
                    onClick={() => setCatOpen(false)}
                    className="block rounded-xl px-3.5 py-2.5 hover:bg-rose-50 transition"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {cat.name}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {cat.subCategories.slice(0, 3).join(" • ")}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/products" className="hover:text-rose-800 transition">
            Catalogue
          </Link>
          <Link href="/brands" className="hover:text-rose-800 transition">
            Brands
          </Link>
          <Link href="/stores" className="hover:text-rose-800 transition">
            Our Stores
          </Link>
        </nav>

        {/* Desktop Search + WhatsApp */}
        <div className="hidden md:flex items-center gap-3 flex-1 max-w-md justify-end">
          <form onSubmit={handleSearch} className="relative flex-1 max-w-xs">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Fevicol, tandem, lock, screw..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none transition"
            />
          </form>

          <a
            href={buildGeneralWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shrink-0 shadow-xs"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden xl:inline">WhatsApp</span>
            <span className="xl:hidden">Inquire</span>
          </a>

          {user ? (
            <div className="inline-flex items-center gap-1.5 shrink-0">
              <Link
                href="/account?tab=wishlist"
                className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-rose-300 hover:text-rose-700 transition"
                title="Liked Products"
              >
                <Heart className="h-4 w-4" />
                {wishlistSlugs.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-rose-700 text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {wishlistSlugs.length}
                  </span>
                )}
              </Link>
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 shrink-0">
                <Link href="/account" className="inline-flex items-center gap-2 hover:text-rose-800">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-rose-800" />
                  )}
                  <span className="hidden xl:inline text-xs font-bold text-slate-800 max-w-[90px] truncate">
                    {user.name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-rose-800 cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-800 transition shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, SKU, brand..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm"
            />
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2.5 text-slate-800"
            >
              Home
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2.5 text-slate-800"
            >
              All Products
            </Link>
            <Link
              href="/brands"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2.5 text-slate-800"
            >
              Partner Brands
            </Link>
            <Link
              href="/stores"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2.5 text-slate-800"
            >
              Our 3 Stores
            </Link>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Categories
            </p>
            <div className="space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/products?category=${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2.5 py-2 text-sm text-slate-700 hover:bg-rose-50"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {user ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-800"
                >
                  <User className="h-3.5 w-3.5" />
                  My Account
                </Link>
                <Link
                  href="/account?tab=wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800"
                >
                  <Heart className="h-3.5 w-3.5 text-rose-700" />
                  Liked ({wishlistSlugs.length})
                </Link>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-900"
              >
                <User className="h-4 w-4" />
                Sign In / Register
              </Link>
            )}
            <a
              href={buildGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Inquiry on WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
