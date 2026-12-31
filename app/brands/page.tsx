import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MessageCircle, Award } from "lucide-react";
import { BRAND_LOGOS } from "@/data/media-map";
import { getCatalogData } from "@/lib/admin-store";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partner Brands",
  description:
    "Authorized partner brands at Build 11 (Matel Group): Pidilite, MG, Godrej, Hettich, Häfele, Europa, Ebco, Euro Paints, Raksh, Asian Paints, Astral, Araldite, Bluecoat & more.",
};

export default async function BrandsPage() {
  const { products, brands } = await getCatalogData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-10 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800 mb-3">
          <Award className="h-3.5 w-3.5" />
          {brands.length}+ Authorized Brand Partnerships
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Our Partner Brands
        </h1>
        <p className="text-slate-600 mt-2">
          Build 11 brings together India&apos;s and the world&apos;s leading hardware,
          adhesive, lock, paint, and plumbing brands across Rajkot &amp; Ahmedabad.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {brands.map((brand) => {
          const count = products.filter((p) => p.brandSlug === brand.slug).length;
          const logoSrc = BRAND_LOGOS[brand.slug];
          return (
            <div
              key={brand.slug}
              className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-rose-300 hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5 h-9">
                    {logoSrc ? (
                      <Image
                        src={logoSrc}
                        alt={brand.name}
                        width={120}
                        height={36}
                        className="h-8 w-auto max-w-[140px] object-contain"
                      />
                    ) : (
                      <>
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: brand.badgeColor }}
                        />
                        <h2 className="font-display text-xl font-bold text-slate-900">
                          {brand.name}
                        </h2>
                      </>
                    )}
                  </div>
                  {count > 0 ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                      {count} {count === 1 ? "line" : "lines"}
                    </span>
                  ) : (
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                      Store Partner
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-rose-800">{brand.tagline}</p>
                <p className="text-xs text-slate-600 mt-1.5">{brand.specialty}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                {count > 0 ? (
                  <Link
                    href={`/products?brand=${brand.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-rose-800 hover:text-rose-950"
                  >
                    View {brand.name} Products
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <a
                    href={buildGeneralWhatsAppUrl(
                      `Hello Build 11 team, I would like to inquire about ${brand.name} (${brand.specialty}) products.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Inquire for {brand.name}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
