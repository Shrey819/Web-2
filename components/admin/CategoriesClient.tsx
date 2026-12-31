"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Check,
  Award,
  Layers,
  Package,
  ArrowRight,
  Save,
} from "lucide-react";
import type { Brand } from "@/types/catalog";
import type { CategoryRecord, ProductRecord } from "@/types/admin";

interface CategoriesClientProps {
  initialCategories: CategoryRecord[];
  initialBrands: Brand[];
  initialProducts: ProductRecord[];
}

export function CategoriesClient({
  initialCategories,
  initialBrands,
  initialProducts,
}: CategoriesClientProps) {
  const [categories, setCategories] = useState<CategoryRecord[]>(initialCategories);
  const [products, setProducts] = useState<ProductRecord[]>(initialProducts);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialCategories[0]?.slug || ""
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [newSub, setNewSub] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);

  const [newCat, setNewCat] = useState({
    name: "",
    shortName: "",
    description: "",
    accentColor: "#9f1239",
    subCategories: "",
  });

  const selected = categories.find((c) => c.slug === selectedSlug) || categories[0];

  const categoryProducts = selected
    ? products.filter((p) => p.categorySlug === selected.slug)
    : [];

  async function saveCategory(cat: CategoryRecord) {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cat),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories);
        setMessage(`Saved "${cat.name}"`);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCat.name,
          shortName: newCat.shortName || newCat.name,
          description: newCat.description,
          accentColor: newCat.accentColor,
          subCategories: newCat.subCategories
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          brandSlugs: [],
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories);
        setSelectedSlug(data.category.slug);
        setShowNewForm(false);
        setNewCat({
          name: "",
          shortName: "",
          description: "",
          accentColor: "#9f1239",
          subCategories: "",
        });
        setMessage(`Created category "${data.category.name}"`);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCategory(slug: string) {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      setCategories(data.categories);
      if (selectedSlug === slug) {
        setSelectedSlug(data.categories[0]?.slug || "");
      }
    }
  }

  function toggleBrandOnCategory(brandSlug: string) {
    if (!selected) return;
    const exists = selected.brandSlugs.includes(brandSlug);
    const updated: CategoryRecord = {
      ...selected,
      brandSlugs: exists
        ? selected.brandSlugs.filter((b) => b !== brandSlug)
        : [...selected.brandSlugs, brandSlug],
    };
    setCategories((prev) =>
      prev.map((c) => (c.slug === selected.slug ? updated : c))
    );
    saveCategory(updated);
  }

  function addSubCategory() {
    if (!selected || !newSub.trim()) return;
    if (selected.subCategories.includes(newSub.trim())) return;
    const updated: CategoryRecord = {
      ...selected,
      subCategories: [...selected.subCategories, newSub.trim()],
    };
    setNewSub("");
    setCategories((prev) =>
      prev.map((c) => (c.slug === selected.slug ? updated : c))
    );
    saveCategory(updated);
  }

  function removeSubCategory(sub: string) {
    if (!selected) return;
    const updated: CategoryRecord = {
      ...selected,
      subCategories: selected.subCategories.filter((s) => s !== sub),
    };
    setCategories((prev) =>
      prev.map((c) => (c.slug === selected.slug ? updated : c))
    );
    saveCategory(updated);
  }

  async function reassignProductBrand(productSlug: string, brandSlug: string) {
    const res = await fetch("/api/admin/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productSlugs: [productSlug],
        brandSlug,
        categorySlug: selected?.slug,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setProducts(data.products);
      setCategories(data.categories);
      setMessage("Updated product brand assignment.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Categories &amp; Brand Mapping
          </h1>
          <p className="text-sm text-slate-500">
            Manage categories, sub-categories, and which brands &amp; products belong to each category.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/categories/brands"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-800 transition"
          >
            <Award className="h-4 w-4 text-rose-800" />
            Manage Brands (Sub-option)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-900 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Category
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {message}
        </div>
      )}

      {showNewForm && (
        <form
          onSubmit={handleCreateCategory}
          className="rounded-2xl border border-rose-200 bg-white p-5 space-y-4 shadow-sm"
        >
          <h2 className="font-display text-base font-bold text-slate-900">
            Create New Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={newCat.name}
                onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                placeholder="e.g. Paints & Coatings"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Short Name
              </label>
              <input
                type="text"
                value={newCat.shortName}
                onChange={(e) => setNewCat({ ...newCat, shortName: e.target.value })}
                placeholder="e.g. Paints"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Sub-Categories (comma separated)
              </label>
              <input
                type="text"
                value={newCat.subCategories}
                onChange={(e) =>
                  setNewCat({ ...newCat, subCategories: e.target.value })
                }
                placeholder="Interior, Exterior, Primer"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Description
            </label>
            <input
              type="text"
              value={newCat.description}
              onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
              placeholder="Short description shown on storefront"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-rose-800 px-4 py-2 text-xs font-bold text-white"
            >
              Create Category
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Category List */}
        <div className="lg:col-span-4 space-y-2">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            const active = selected?.slug === cat.slug;
            return (
              <div
                key={cat.slug}
                onClick={() => setSelectedSlug(cat.slug)}
                className={`rounded-2xl border p-4 cursor-pointer transition flex items-center justify-between ${
                  active
                    ? "border-rose-700 bg-rose-50/70 shadow-xs"
                    : "border-slate-200 bg-white hover:border-rose-300"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-rose-800 shrink-0" />
                    <p className="font-display font-bold text-sm text-slate-900 truncate">
                      {cat.name}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {cat.brandSlugs.length} brands • {count} products •{" "}
                    {cat.subCategories.length} sub-categories
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteCategory(cat.slug);
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg"
                  title="Delete category"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Right: Category Details, Brands & Products */}
        {selected && (
          <div className="lg:col-span-8 space-y-5">
            {/* Sub-Categories */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {selected.name} — Sub-Categories
                </h2>
                <button
                  type="button"
                  onClick={() => saveCategory(selected)}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.subCategories.map((sub) => (
                  <span
                    key={sub}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800"
                  >
                    {sub}
                    <button
                      type="button"
                      onClick={() => removeSubCategory(sub)}
                      className="text-slate-400 hover:text-rose-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSub}
                  onChange={(e) => setNewSub(e.target.value)}
                  placeholder="Add sub-category..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={addSubCategory}
                  className="rounded-xl bg-rose-800 px-4 py-2 text-xs font-bold text-white"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Assign Brands to Category */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Assigned Brands in {selected.shortName}
                </h2>
                <p className="text-xs text-slate-500">
                  Click any brand to link or unlink it from this category.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {initialBrands.map((brand) => {
                  const linked = selected.brandSlugs.includes(brand.slug);
                  return (
                    <button
                      key={brand.slug}
                      type="button"
                      onClick={() => toggleBrandOnCategory(brand.slug)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        linked
                          ? "border-rose-700 bg-rose-800 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300"
                      }`}
                    >
                      {linked && <Check className="h-3.5 w-3.5" />}
                      {brand.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Products in Category (Reassign Brand directly) */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                  <Package className="h-4 w-4 text-rose-800" />
                  Products in {selected.shortName} ({categoryProducts.length})
                </h2>
                <Link
                  href="/admin/products/new"
                  className="text-xs font-bold text-rose-800 hover:underline"
                >
                  + Add Product
                </Link>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                {categoryProducts.length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    No products assigned to this category yet.
                  </p>
                ) : (
                  categoryProducts.map((prod) => (
                    <div
                      key={prod.slug}
                      className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/admin/products/${prod.slug}`}
                          className="text-sm font-bold text-slate-900 hover:text-rose-800"
                        >
                          {prod.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {prod.subCategory} • {prod.variants.length} variants
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-semibold text-slate-500">
                          Brand:
                        </label>
                        <select
                          value={prod.brandSlug}
                          onChange={(e) =>
                            reassignProductBrand(prod.slug, e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          {initialBrands.map((b) => (
                            <option key={b.slug} value={b.slug}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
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
