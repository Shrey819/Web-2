import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  MessageCircle,
  MapPin,
  CheckCircle2,
  Sparkles,
  Building2,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { STORE_LOCATIONS } from "@/data/stores";
import { BRAND_LOGOS } from "@/data/media-map";
import { getCatalogData } from "@/lib/admin-store";
import { ProductCard } from "@/components/catalog/ProductCard";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, categories, brands } = await getCatalogData();
  const brandMap = new Map(brands.map((b) => [b.slug, b]));
  const featuredProducts = products.filter((p) => p.featured);
  const displayFeatured =
    featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);
  const totalVariants = products.reduce((acc, p) => acc + p.variants.length, 0);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-950 via-rose-900 to-slate-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #ffffff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-rose-100 backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Matel Group Retail &amp; Smart Home Hardware Showcase
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Build Your Dream Home with{" "}
                <span className="text-amber-300">Build 11</span>
              </h1>

              <p className="text-base sm:text-lg text-rose-100/90 max-w-2xl leading-relaxed">
                From furniture fittings, modular kitchen tandems, and high-security locks to
                adhesives, fasteners, paints, and plumbing — explore complete size combinations and
                official catalogue MRPs, then inquire directly on WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-rose-950 hover:bg-rose-50 transition shadow-lg"
                >
                  Explore Full Catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={buildGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-500 transition shadow-lg"
                >
                  <MessageCircle className="h-4 w-4" />
                  Inquiry Now on WhatsApp
                </a>
              </div>
            </div>

            {/* Hero Stats / Smart Concept Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/10 backdrop-blur-md p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-rose-200">
                      Live Catalogue Snapshot
                    </p>
                    <p className="font-display text-xl font-bold text-white mt-0.5">
                      Matel Group Price List
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-xs font-bold text-amber-200">
                    2026 Edition
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="font-display text-3xl font-extrabold text-white">
                      {products.length}+
                    </p>
                    <p className="text-xs text-rose-100 mt-1">Product Lines</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="font-display text-3xl font-extrabold text-amber-300">
                      {totalVariants}+
                    </p>
                    <p className="text-xs text-rose-100 mt-1">Size &amp; SKU Options</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="font-display text-3xl font-extrabold text-white">
                      {brands.length}
                    </p>
                    <p className="text-xs text-rose-100 mt-1">Partner Brands</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4">
                    <p className="font-display text-3xl font-extrabold text-white">
                      3 Stores
                    </p>
                    <p className="text-xs text-rose-100 mt-1">Rajkot &amp; Ahmedabad</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-rose-100">
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    Compare every size, thickness &amp; finish on one page
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    1-Click WhatsApp inquiry with exact SKU &amp; MRP reference
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Build 11 Works */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                1. Pick Any Product
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Browse by room, category, or trusted partner brand.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                2. View All Size Combinations &amp; MRP
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Select exact dimensions, packing, finish, and catalogue MRP.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                3. Inquiry Now on WhatsApp
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Send your selected SKU directly to our Rajkot/Ahmedabad team.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-rose-800">
              Catalogue Categories
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Everything for Your Dream Home
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800 hover:text-rose-950"
          >
            View all {products.length} products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-rose-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {count} items
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-rose-800 transition">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-rose-800">
                  <span>Explore {cat.shortName}</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-rose-800">
                Smart Models &amp; Bestsellers
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Popular Hardware &amp; Adhesives
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800 hover:text-rose-950"
            >
              Browse full price list
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayFeatured.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                brand={brandMap.get(product.brandSlug)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Partner Brands */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-rose-800">
              Authorized Partner Network
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Trusted Brands Under One Roof
            </h2>
          </div>
          <Link
            href="/brands"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-800 hover:text-rose-950"
          >
            All {brands.length} partner brands
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {brands.map((brand) => {
            const logoSrc = BRAND_LOGOS[brand.slug];
            const brandCount = products.filter((p) => p.brandSlug === brand.slug).length;
            return (
              <Link
                key={brand.slug}
                href={
                  brand.isPartnerShowcaseOnly && brandCount === 0
                    ? "/brands"
                    : `/products?brand=${brand.slug}`
                }
                className="group rounded-2xl border border-slate-200 bg-white p-4 hover:border-rose-300 hover:shadow-sm transition flex flex-col justify-between"
              >
                <div>
                  <div className="h-9 flex items-center mb-2">
                    {logoSrc ? (
                      <Image
                        src={logoSrc}
                        alt={brand.name}
                        width={110}
                        height={36}
                        className="h-7 w-auto max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: brand.badgeColor }}
                        />
                        <span className="font-display text-sm font-bold text-slate-900 group-hover:text-rose-800 transition truncate">
                          {brand.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {brand.specialty}
                  </p>
                </div>
                {brand.isPartnerShowcaseOnly && (
                  <span className="mt-2 inline-block text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full w-fit">
                    Store Inquiry
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3 Store Locations */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-rose-400">
                Visit Our Showrooms
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
                3 Hardware Stores Across Rajkot &amp; Ahmedabad
              </h2>
            </div>
            <Link
              href="/stores"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-300 hover:text-white"
            >
              Store details &amp; hours
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STORE_LOCATIONS.map((store) => (
              <div
                key={store.id}
                className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-950 border border-rose-800 px-3 py-1 text-xs font-bold text-rose-200">
                      <MapPin className="h-3.5 w-3.5" />
                      {store.city}, {store.state}
                    </span>
                    <Building2 className="h-5 w-5 text-slate-500" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {store.name}
                  </h3>
                  <p className="text-xs font-semibold text-amber-300">{store.role}</p>
                  <p className="text-sm text-slate-400">{store.address}</p>
                  <ul className="space-y-1.5 pt-2">
                    {store.specialties.map((spec) => (
                      <li
                        key={spec}
                        className="text-xs text-slate-300 flex items-center gap-2"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        {spec}
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={buildGeneralWhatsAppUrl(
                    `Hello ${store.name} (${store.city}) team, I would like to inquire about products from Build 11.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Inquire at {store.name}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
