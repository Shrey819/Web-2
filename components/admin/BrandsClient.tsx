"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  Plus,
  Trash2,
  Package,
  Search,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import type { Brand } from "@/types/catalog";
import type { CategoryRecord, ProductRecord } from "@/types/admin";

interface BrandsClientProps {
  initialBrands: Brand[];
  initialCategories: CategoryRecord[];
  initialProducts: ProductRecord[];
}

export function BrandsClient({
  initialBrands,
  initialCategories,
  initialProducts,
}: BrandsClientProps) {
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [products, setProducts] = useState<ProductRecord[]>(initialProducts);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialBrands[0]?.slug || ""
  );
  const [showNew, setShowNew] = useState(false);
  const [searchAssign, setSearchAssign] = useState("");
  const [message, setMessage] = useState("");

  const [newBrand, setNewBrand] = useState({
    name: "",
    tagline: "",
    specialty: "",
    badgeColor: "#9f1239",
    featured: true,
  });

  const selected = brands.find((b) => b.slug === selectedSlug) || brands[0];
  const brandProducts = selected
    ? products.filter((p) => p.brandSlug === selected.slug)
    : [];

  const candidateProducts = selected
    ? products
        .filter(
          (p) =>
            p.brandSlug !== selected.slug &&
            (searchAssign.trim() === "" ||
              p.name.toLowerCase().includes(searchAssign.toLowerCase()))
        )
        .slice(0, 8)
    : [];

  async function handleCreateBrand(e: React.FormEvent) {
    e.preventDefault();
    if (!newBrand.name.trim()) return;
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newBrand),
    });
    const data = await res.json();
    if (res.ok) {
      setBrands(data.brands);
      setSelectedSlug(data.brand.slug);
      setShowNew(false);
      setNewBrand({
        name: "",
        tagline: "",
        specialty: "",
        badgeColor: "#9f1239",
        featured: true,
      });
      setMessage(`Added brand "${data.brand.name}"`);
    }
  }

  async function handleDeleteBrand(slug: string) {
    if (!confirm("Delete this brand?")) return;
    const res = await fetch(`/api/admin/brands?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setBrands(data.brands);
      if (selectedSlug === slug) {
        setSelectedSlug(data.brands[0]?.slug || "");
      }
    }
  }

  async function assignProductToBrand(productSlug: string) {
    if (!selected) return;
    const res = await fetch("/api/admin/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productSlugs: [productSlug],
        brandSlug: selected.slug,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setProducts(data.products);
      setMessage(`Assigned product to ${selected.name}`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-800 hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Categories
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Brands Management
          </h1>
          <p className="text-sm text-slate-500">
            Manage partner brands and assign or move products under any brand.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-900 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Brand
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {message}
        </div>
      )}

      {showNew && (
        <form
          onSubmit={handleCreateBrand}
          className="rounded-2xl border border-rose-200 bg-white p-5 space-y-4 shadow-sm"
        >
          <h2 className="font-display text-base font-bold text-slate-900">
            New Brand
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Brand Name *
              </label>
              <input
                type="text"
                required
                value={newBrand.name}
                onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                placeholder="e.g. Dormakaba"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tagline
              </label>
              <input
                type="text"
                value={newBrand.tagline}
                onChange={(e) =>
                  setNewBrand({ ...newBrand, tagline: e.target.value })
                }
                placeholder="e.g. Door Closers & Access Control"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Specialty
              </label>
              <input
                type="text"
                value={newBrand.specialty}
                onChange={(e) =>
                  setNewBrand({ ...newBrand, specialty: e.target.value })
                }
                placeholder="e.g. Architectural Door Hardware"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={newBrand.featured}
                onChange={(e) =>
                  setNewBrand({ ...newBrand, featured: e.target.checked })
                }
              />
              Featured Brand
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowNew(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-rose-800 px-4 py-2 text-xs font-bold text-white"
              >
                Save Brand
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Brands List */}
        <div className="lg:col-span-4 space-y-2">
          {brands.map((b) => {
            const count = products.filter((p) => p.brandSlug === b.slug).length;
            const active = selected?.slug === b.slug;
            return (
              <div
                key={b.slug}
                onClick={() => setSelectedSlug(b.slug)}
                className={`rounded-2xl border p-4 cursor-pointer transition flex items-center justify-between ${
                  active
                    ? "border-rose-700 bg-rose-50/70 shadow-xs"
                    : "border-slate-200 bg-white hover:border-rose-300"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: b.badgeColor }}
                    />
                    <p className="font-display font-bold text-sm text-slate-900 truncate">
                      {b.name}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 truncate">
                    {count} products • {b.specialty || b.tagline}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteBrand(b.slug);
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected Brand Details & Assigned Products */}
        {selected && (
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-rose-800" />
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    {selected.name}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">{selected.tagline}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {initialCategories
                    .filter((c) => c.brandSlugs.includes(selected.slug))
                    .map((c) => (
                      <span
                        key={c.slug}
                        className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800 border border-rose-100"
                      >
                        {c.shortName}
                      </span>
                    ))}
                </div>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-extrabold text-slate-900">
                  {brandProducts.length}
                </p>
                <p className="text-xs text-slate-500">Assigned Products</p>
              </div>
            </div>

            {/* Quick Assign Products to Brand */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Assign Other Products to {selected.name}
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchAssign}
                  onChange={(e) => setSearchAssign(e.target.value)}
                  placeholder="Search product name to assign to this brand..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs"
                />
              </div>
              {searchAssign.trim() && (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {candidateProducts.length === 0 ? (
                    <p className="p-3 text-xs text-slate-500">No matching products found.</p>
                  ) : (
                    candidateProducts.map((p) => (
                      <div
                        key={p.slug}
                        className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-slate-50/40"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-slate-500">Current brand: {p.brandSlug}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => assignProductToBrand(p.slug)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-800 px-3 py-1.5 font-bold text-white cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Assign
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Products Currently Under This Brand */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package className="h-4 w-4 text-rose-800" />
                  Products under {selected.name}
                </h3>
                <Link
                  href={`/admin/products?brand=${selected.slug}`}
                  className="text-xs font-bold text-rose-800 hover:underline"
                >
                  Open in Products →
                </Link>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                {brandProducts.length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    No products assigned to this brand yet.
                  </p>
                ) : (
                  brandProducts.map((p) => (
                    <div
                      key={p.slug}
                      className="px-5 py-3 flex items-center justify-between hover:bg-slate-50"
                    >
                      <div>
                        <Link
                          href={`/admin/products/${p.slug}`}
                          className="text-sm font-bold text-slate-900 hover:text-rose-800"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {p.categorySlug} • {p.subCategory} • {p.variants.length} SKUs
                        </p>
                      </div>
                      <Link
                        href={`/admin/products/${p.slug}`}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-800"
                      >
                        Edit
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
