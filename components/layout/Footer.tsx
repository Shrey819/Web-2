import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, MessageCircle } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { STORE_LOCATIONS } from "@/data/stores";
import { COMPANY_LOGO } from "@/data/media-map";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Link href="/" className="inline-block" aria-label="Build 11 by Matel Group Home">
                <BrandLogo variant="dark" size="md" />
              </Link>
              <div className="h-9 w-9 rounded-lg bg-rose-900/90 border border-rose-700/50 p-1 flex items-center justify-center shrink-0">
                <Image
                  src={COMPANY_LOGO}
                  alt="Matel Group"
                  width={32}
                  height={32}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Your all-India hardware, furniture fittings, adhesives, locks, paints, and
              plumbing showcase. Explore exact size combinations and catalogue MRPs, then
              inquire directly on WhatsApp.
            </p>
            <a
              href={buildGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Product Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="text-slate-400 hover:text-white transition"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Explore Build 11
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/products" className="text-slate-400 hover:text-white transition">
                  Complete Catalogue
                </Link>
              </li>
              <li>
                <Link href="/brands" className="text-slate-400 hover:text-white transition">
                  Partner Brands
                </Link>
              </li>
              <li>
                <Link href="/stores" className="text-slate-400 hover:text-white transition">
                  Rajkot &amp; Ahmedabad Stores
                </Link>
              </li>
              <li>
                <Link
                  href="/products?brand=pidilite"
                  className="text-slate-400 hover:text-white transition"
                >
                  Pidilite &amp; Fevicol Range
                </Link>
              </li>
              <li>
                <Link
                  href="/products?brand=mg"
                  className="text-slate-400 hover:text-white transition"
                >
                  MG Kitchen &amp; Wardrobe
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-rose-400 hover:text-rose-300 font-semibold transition"
                >
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          {/* 3 Store Locations */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              3 Stores • 2 Cities
            </h3>
            <div className="space-y-4 text-sm">
              {STORE_LOCATIONS.map((store) => (
                <div key={store.id} className="space-y-1">
                  <p className="font-semibold text-white flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                    {store.name} ({store.city})
                  </p>
                  <p className="text-xs text-slate-400 pl-5">{store.address}</p>
                  <p className="text-xs text-slate-400 pl-5 inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {store.phone}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Build 11 — Matel Group. All rights reserved.</p>
          <p>
            Catalogue prices shown are MRP (W.E.F May / June / Nov 2026). Contact via WhatsApp for
            live retail &amp; dealer quotes.
          </p>
        </div>
      </div>
    </footer>
  );
}
