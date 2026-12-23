"use client";

import { useMemo, useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { BRANDS } from "@/data/brands";
import { ProductCard } from "@/components/catalog/ProductCard";

interface CatalogExplorerProps {
  initialCategory?: string;
  initialBrand?: string;
  initialQuery?: string;
}

export function CatalogExplorer({
  initialCategory = "",
  initialBrand = "",
  initialQuery = "",
}: CatalogExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [search, setSearch] = useState(initialQuery);

  const catalogBrands = useMemo(
    () => BRANDS.filter((b) => !b.isPartnerShowcaseOnly),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (selectedCategory && p.categorySlug !== selectedCategory) return false;
      if (selectedBrand && p.brandSlug !== selectedBrand) return false;
      if (!q) return true;

      const brandName =
        BRANDS.find((b) => b.slug === p.brandSlug)?.name.toLowerCase() ?? "";
      const inMeta =
        p.name.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        brandName.includes(q);
      if (inMeta) return true;

      return p.variants.some(
        (v) =>
          v.sku.toLowerCase().includes(q) ||
          (v.code && v.code.toLowerCase().includes(q)) ||
          (v.finish && v.finish.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, selectedBrand, search]);

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedBrand("");
    setSearch("");
  };

  const hasFilters = Boolean(selectedCategory || selectedBrand || search.trim());

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, SKU (e.g. 110101), size (e.g. 500ml)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Category */}
          <div className="md:col-span-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-rose-700 focus:bg-white focus:outline-none"
            >
              <option value="">All Categories ({CATEGORIES.length})</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div className="md:col-span-3">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-rose-700 focus:bg-white focus:outline-none"
            >
              <option value="">All Brands ({catalogBrands.length})</option>
              {catalogBrands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Quick Filter:
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              selectedCategory === ""
                ? "bg-rose-800 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() =>
                setSelectedCategory(
                  selectedCategory === cat.slug ? "" : cat.slug
                )
              }
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedCategory === cat.slug
                  ? "bg-rose-800 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.shortName}
            </button>
          ))}

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          Showing <span className="font-bold text-slate-900">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "product" : "products"}
        </p>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            No matching products found
          </p>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            Try clearing your filters or searching by a different keyword or SKU.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-900 transition"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
