import type { Metadata } from "next";
import { getCatalogData } from "@/lib/admin-store";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Catalogue",
  description:
    "Browse Build 11's complete hardware, kitchen, wardrobe, lock, fastener, and adhesive catalogue with official Matel Group MRPs.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; brand?: string; q?: string }>;
}) {
  const [params, { products, categories, brands }] = await Promise.all([
    searchParams,
    getCatalogData(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-800">
          Matel Group Price List
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
          Build 11 Product Catalogue
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
          Open any product to view all size combinations, finishes, packing details, and
          catalogue MRPs — and inquire directly on WhatsApp.
        </p>
      </div>

      <CatalogExplorer
        products={products}
        categories={categories}
        brands={brands}
        initialCategory={params.category ?? ""}
        initialBrand={params.brand ?? ""}
        initialQuery={params.q ?? ""}
      />
    </div>
  );
}
