"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  PlusCircle,
  FileSpreadsheet,
  Edit3,
  Trash2,
  Star,
  Download,
} from "lucide-react";
import type { Brand } from "@/types/catalog";
import type { CategoryRecord, ProductRecord } from "@/types/admin";

interface ProductsClientProps {
  initialProducts: ProductRecord[];
  categories: CategoryRecord[];
  brands: Brand[];
  initialBrandFilter?: string;
}

export function ProductsClient({
  initialProducts,
  categories,
  brands,
  initialBrandFilter = "",
}: ProductsClientProps) {
  const [products, setProducts] = useState<ProductRecord[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState(initialBrandFilter);

  const brandMap = useMemo(
    () => new Map(brands.map((b) => [b.slug, b.name])),
    [brands]
  );
  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.shortName])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categorySlug !== categoryFilter) return false;
      if (brandFilter && p.brandSlug !== brandFilter) return false;
      if (!q) return true;
      if (p.name.toLowerCase().includes(q)) return true;
      if (p.subCategory.toLowerCase().includes(q)) return true;
      return p.variants.some(
        (v) =>
          v.sku.toLowerCase().includes(q) ||
          (v.code && v.code.toLowerCase().includes(q))
      );
    });
  }, [products, query, categoryFilter, brandFilter]);

  async function handleDelete(slug: string, name: string) {
    if (!confirm(`Delete "${name}" and all its variants?`)) return;
    const res = await fetch(
      `/api/admin/products?slug=${encodeURIComponent(slug)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (res.ok) {
      setProducts(data.products);
    }
  }

  const exportUrl = `/api/admin/products/excel?mode=export${
    brandFilter ? `&brand=${encodeURIComponent(brandFilter)}` : ""
  }${categoryFilter ? `&category=${encodeURIComponent(categoryFilter)}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Products ({filtered.length})
          </h1>
          <p className="text-sm text-slate-500">
            Manage products, multi-size SKU variants, MRP &amp; DLR rates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={exportUrl}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-emerald-400 hover:text-emerald-800 transition"
          >
            <Download className="h-4 w-4 text-emerald-700" />
            Export Excel
          </a>
          <Link
            href="/admin/products/import"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-800 transition"
          >
            <FileSpreadsheet className="h-4 w-4 text-rose-800" />
            Import Excel
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-900 transition"
          >
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, SKU, or code..."
            className="w-full rounded-xl border border-slate-200 pl-10 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Brand</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">SKUs / Sizes</th>
                <th className="px-5 py-3">MRP Range</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const prices = p.variants
                  .map((v) => v.mrp)
                  .filter((m): m is number => typeof m === "number");
                const minP = prices.length ? Math.min(...prices) : null;
                const maxP = prices.length ? Math.max(...prices) : null;

                return (
                  <tr key={p.slug} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-10 w-10 rounded-lg object-contain border border-slate-200 bg-white shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/admin/products/${p.slug}`}
                              className="font-bold text-slate-900 hover:text-rose-800 truncate"
                            >
                              {p.name}
                            </Link>
                            {p.featured && (
                              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate">
                            {p.subCategory}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-slate-800">
                      {brandMap.get(p.brandSlug) || p.brandSlug}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {catMap.get(p.categorySlug) || p.categorySlug}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {p.variants.length} variants
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-900">
                      {minP === null
                        ? "On Request"
                        : minP === maxP
                        ? `₹${minP.toLocaleString("en-IN")}`
                        : `₹${minP.toLocaleString("en-IN")} – ₹${maxP?.toLocaleString(
                            "en-IN"
                          )}`}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/products/${p.slug}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.slug, p.name)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-300 hover:text-rose-700 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
