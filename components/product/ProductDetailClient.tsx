"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Tag,
  Package,
  MapPin,
  Layers,
  Info,
} from "lucide-react";
import type { Brand, Category, Product } from "@/types/catalog";
import { STORE_LOCATIONS } from "@/data/stores";
import { formatINR } from "@/lib/utils";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import { ProductVisual } from "@/components/ui/ProductVisual";

interface ProductDetailClientProps {
  product: Product;
  brand?: Brand;
  category?: Category;
}

export function ProductDetailClient({
  product,
  brand,
  category,
}: ProductDetailClientProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [preferredStore, setPreferredStore] = useState("Any Store / All-India");
  const [question, setQuestion] = useState("");

  const selectedVariant = product.variants[selectedIndex] ?? product.variants[0];

  const hasGroups = useMemo(
    () => product.variants.some((v) => Boolean(v.group)),
    [product.variants]
  );

  const groupedVariants = useMemo(() => {
    if (!hasGroups)
      return [
        {
          group: "All Sizes",
          items: product.variants.map((v, i) => ({ v, i })),
        },
      ];
    const map = new Map<
      string,
      { v: (typeof product.variants)[number]; i: number }[]
    >();
    product.variants.forEach((v, i) => {
      const key = v.group || "Other";
      const list = map.get(key) ?? [];
      list.push({ v, i });
      map.set(key, list);
    });
    return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
  }, [hasGroups, product]);

  const whatsappUrl = buildProductWhatsAppUrl({
    product,
    brandName: brand?.name ?? product.brandSlug,
    variant: selectedVariant,
    quantity,
    storeName: preferredStore,
    customQuestion: question,
  });

  return (
    <div className="space-y-12">
      {/* Top 2-Column Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Visual & Highlights */}
        <div className="lg:col-span-5 space-y-5">
          <ProductVisual
            productSlug={product.slug}
            brandSlug={product.brandSlug}
            categorySlug={product.categorySlug}
            brandName={brand?.name ?? product.brandSlug}
            brandColor={brand?.badgeColor}
            productName={product.name}
            variantCount={product.variants.length}
            size="lg"
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Product Highlights
            </p>
            <ul className="space-y-2">
              {product.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-700"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>W.E.F: {product.wefDate}</span>
              <span>Catalogue Ref: {product.cataloguePage}</span>
            </div>
          </div>
        </div>

        {/* Right: Title, Live Selected Price & Interactive Size Selector */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {brand && (
                <Link
                  href={`/products?brand=${brand.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-rose-800 transition"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: brand.badgeColor }}
                  />
                  {brand.name}
                </Link>
              )}
              {category && (
                <Link
                  href={`/products?category=${category.slug}`}
                  className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800 hover:bg-rose-100 transition"
                >
                  {category.shortName} • {product.subCategory}
                </Link>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
              {product.name}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.shortDescription}
            </p>
          </div>

          {/* Selected Size & Live MRP Card */}
          <div className="rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-stone-50 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
                  Selected Size / SKU
                </p>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                  {selectedVariant.sku}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                  {selectedVariant.code && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 font-semibold">
                      <Tag className="h-3.5 w-3.5 text-slate-400" />
                      Code: {selectedVariant.code}
                    </span>
                  )}
                  {selectedVariant.packing && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 font-semibold">
                      <Package className="h-3.5 w-3.5 text-slate-400" />
                      Pack: {selectedVariant.packing}
                    </span>
                  )}
                  {selectedVariant.finish && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 font-semibold">
                      Finish: {selectedVariant.finish}
                    </span>
                  )}
                  {selectedVariant.dimensions && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 font-semibold">
                      Dim: {selectedVariant.dimensions}
                    </span>
                  )}
                  {selectedVariant.capacity && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 font-semibold">
                      Cap: {selectedVariant.capacity}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Catalogue MRP
                </p>
                <p className="font-display text-3xl font-extrabold text-rose-900 mt-0.5">
                  {formatINR(selectedVariant.mrp)}
                </p>
                {selectedVariant.mrpNote && (
                  <p className="text-xs font-semibold text-amber-700 mt-0.5">
                    ({selectedVariant.mrpNote})
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Size Chips */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Layers className="h-4 w-4 text-rose-800" />
                Choose Size / Combination ({product.variants.length} Options)
              </h2>
            </div>

            <div className="space-y-4">
              {groupedVariants.map(({ group, items }) => (
                <div key={group} className="space-y-2">
                  {hasGroups && (
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {group}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {items.map(({ v, i }) => {
                      const active = i === selectedIndex;
                      return (
                        <button
                          key={`${v.code ?? ""}-${v.sku}-${i}`}
                          type="button"
                          onClick={() => setSelectedIndex(i)}
                          className={`rounded-xl border px-3.5 py-2 text-left transition ${
                            active
                              ? "border-rose-800 bg-rose-800 text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-800 hover:border-rose-300 hover:bg-rose-50/50"
                          }`}
                        >
                          <span className="block text-xs font-bold">{v.sku}</span>
                          <span
                            className={`block text-[11px] ${
                              active ? "text-rose-100" : "text-slate-500"
                            }`}
                          >
                            {v.mrp !== null ? formatINR(v.mrp) : "On Req"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Complete Catalogue Size & Price Matrix Table */}
      <section className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="px-5 sm:px-7 py-5 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              All Size Combinations &amp; Catalogue Price List
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any row below to select that size for your WhatsApp inquiry.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 w-fit">
            <Info className="h-3.5 w-3.5 text-rose-700" />
            {product.variants.length} Variants Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 sm:px-6">Select</th>
                {product.variants.some((v) => v.code) && (
                  <th className="py-3.5 px-4">Code</th>
                )}
                <th className="py-3.5 px-4">Size / SKU</th>
                {product.variants.some((v) => v.finish) && (
                  <th className="py-3.5 px-4">Finish</th>
                )}
                {product.variants.some((v) => v.dimensions) && (
                  <th className="py-3.5 px-4">Dimensions</th>
                )}
                {product.variants.some((v) => v.capacity) && (
                  <th className="py-3.5 px-4">Capacity</th>
                )}
                {product.variants.some((v) => v.packing) && (
                  <th className="py-3.5 px-4">Packing</th>
                )}
                <th className="py-3.5 px-4 sm:px-6 text-right">MRP (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {product.variants.map((v, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <tr
                    key={`${v.code ?? ""}-${v.sku}-${idx}`}
                    onClick={() => setSelectedIndex(idx)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? "bg-rose-50/90 font-semibold"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="py-3 px-4 sm:px-6">
                      <span
                        className={`inline-flex h-4 w-4 rounded-full border items-center justify-center ${
                          isSelected
                            ? "border-rose-800 bg-rose-800"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )}
                      </span>
                    </td>
                    {product.variants.some((item) => item.code) && (
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">
                        {v.code ?? "—"}
                      </td>
                    )}
                    <td className="py-3 px-4 text-slate-900">{v.sku}</td>
                    {product.variants.some((item) => item.finish) && (
                      <td className="py-3 px-4 text-slate-600">{v.finish ?? "—"}</td>
                    )}
                    {product.variants.some((item) => item.dimensions) && (
                      <td className="py-3 px-4 text-slate-600">
                        {v.dimensions ?? "—"}
                      </td>
                    )}
                    {product.variants.some((item) => item.capacity) && (
                      <td className="py-3 px-4 text-slate-600">
                        {v.capacity ?? "—"}
                      </td>
                    )}
                    {product.variants.some((item) => item.packing) && (
                      <td className="py-3 px-4 text-slate-600">{v.packing ?? "—"}</td>
                    )}
                    <td className="py-3 px-4 sm:px-6 text-right font-bold text-slate-900">
                      {formatINR(v.mrp)}
                      {v.mrpNote && (
                        <span className="block text-[10px] font-medium text-slate-500">
                          {v.mrpNote}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Downside Inquiry Now Section -> WhatsApp */}
      <section
        id="inquiry-now"
        className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/40 p-6 sm:p-8 shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <MessageCircle className="h-3.5 w-3.5" />
              Direct WhatsApp Product Inquiry
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Have a Question or Need Best Price?
            </h2>
            <p className="text-sm text-slate-600">
              Your selected size (<span className="font-bold text-slate-900">{selectedVariant.sku}</span>
              {selectedVariant.code ? ` • Code ${selectedVariant.code}` : ""}) will be
              attached automatically to your WhatsApp message so our Rajkot / Ahmedabad
              hardware team can assist you immediately.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Quantity */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Quantity Needed
                </label>
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-slate-600 hover:text-slate-900"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 text-sm font-bold text-slate-900 min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2.5 text-slate-600 hover:text-slate-900"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Preferred Store */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Preferred Store / Dispatch
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={preferredStore}
                    onChange={(e) => setPreferredStore(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="Any Store / All-India">
                      All-India / Nearest Store
                    </option>
                    {STORE_LOCATIONS.map((s) => (
                      <option key={s.id} value={`${s.name} (${s.city})`}>
                        {s.name} — {s.city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Ask a Question (Optional)
              </label>
              <textarea
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. Is this available in Matel Hardware Rajkot today? Can you share dealer/bulk rate?"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Right: Summary & Big Inquiry Now CTA */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
              <div className="space-y-1 border-b border-slate-100 pb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Inquiry Reference
                </p>
                <p className="font-display text-base font-bold text-slate-900">
                  {product.name}
                </p>
                <p className="text-xs text-slate-600">
                  Size: <span className="font-semibold text-slate-900">{selectedVariant.sku}</span>
                  {selectedVariant.code ? ` • Code: ${selectedVariant.code}` : ""}
                </p>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Catalogue MRP</span>
                <span className="font-bold text-slate-900">
                  {formatINR(selectedVariant.mrp)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Quantity</span>
                <span className="font-bold text-slate-900">{quantity}</span>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-base font-bold text-white hover:bg-emerald-700 transition shadow-md"
              >
                <MessageCircle className="h-5 w-5" />
                Inquiry Now on WhatsApp
              </a>

              <p className="text-[11px] text-center text-slate-500">
                No payment required online. Direct support from Matel Group team.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
