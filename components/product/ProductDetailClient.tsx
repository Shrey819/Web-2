"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  ShoppingBag,
  X,
  AlertCircle,
} from "lucide-react";
import type { Brand, Category } from "@/types/catalog";
import type { ProductRecord } from "@/types/admin";
import { STORE_LOCATIONS } from "@/data/stores";
import { formatINR } from "@/lib/utils";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import { ProductVisual } from "@/components/ui/ProductVisual";
import { LikeButton } from "@/components/ui/LikeButton";
import { useAuthWishlist } from "@/components/providers/AuthWishlistProvider";

interface ProductDetailClientProps {
  product: ProductRecord;
  brand?: Brand;
  category?: Category;
}

export function ProductDetailClient({
  product,
  brand,
  category,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { user } = useAuthWishlist();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const galleryImages = useMemo(() => {
    const list = product.images?.length ? product.images : [];
    if (product.imageUrl && !list.includes(product.imageUrl)) {
      return [product.imageUrl, ...list];
    }
    return list.length > 0 ? list : product.imageUrl ? [product.imageUrl] : [];
  }, [product.imageUrl, product.images]);
  const activeImageUrl = galleryImages[activeImageIdx] || product.imageUrl;
  const [preferredStore, setPreferredStore] = useState("Any Store / All-India");
  const [question, setQuestion] = useState("");

  const [orderOpen, setOrderOpen] = useState(false);
  const [orderPhone, setOrderPhone] = useState("");
  const [orderCity, setOrderCity] = useState("Rajkot");
  const [orderAddress, setOrderAddress] = useState("");
  const [orderStoreId, setOrderStoreId] = useState(STORE_LOCATIONS[0]?.id || "matel-hardware-rajkot");
  const [orderPayMethod, setOrderPayMethod] = useState<"COD" | "ONLINE">("COD");
  const [orderPayRef, setOrderPayRef] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setOrderError("");
    setPlacingOrder(true);
    try {
      const unitPrice = Number(selectedVariant.mrp ?? 0);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerPhone: orderPhone,
          city: orderCity,
          address: orderAddress,
          storeId: orderStoreId,
          paymentMethod: orderPayMethod,
          paymentRef: orderPayMethod === "ONLINE" ? orderPayRef : undefined,
          notes: question || undefined,
          items: [
            {
              sku: selectedVariant.sku,
              code: selectedVariant.code,
              productSlug: product.slug,
              productName: product.name,
              brandName: brand?.name ?? product.brandSlug,
              dimensions: selectedVariant.dimensions,
              finish: selectedVariant.finish,
              packing: selectedVariant.packing,
              qty: quantity,
              unitPrice,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error || "Unable to place order.");
        setPlacingOrder(false);
        return;
      }
      setOrderOpen(false);
      router.push("/account?tab=orders");
      router.refresh();
    } catch {
      setOrderError("Network error placing order.");
      setPlacingOrder(false);
    }
  }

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
            imageUrl={activeImageUrl}
            size="lg"
          />

          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {galleryImages.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`h-16 w-16 shrink-0 rounded-xl border p-1 bg-white transition cursor-pointer ${
                    i === activeImageIdx
                      ? "border-rose-700 ring-2 ring-rose-100"
                      : "border-slate-200 hover:border-rose-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${i + 1}`}
                    className="h-full w-full object-contain rounded-lg"
                  />
                </button>
              ))}
            </div>
          )}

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

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <LikeButton productSlug={product.slug} variant="button" />
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    router.push(`/login?next=${encodeURIComponent(`/product/${product.slug}`)}`);
                    return;
                  }
                  setOrderOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-900 transition cursor-pointer shadow-xs"
              >
                <ShoppingBag className="h-4 w-4" />
                Place Order (COD / Online)
              </button>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900">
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

              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    router.push(`/login?next=${encodeURIComponent(`/product/${product.slug}`)}`);
                    return;
                  }
                  setOrderOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-800 px-6 py-3.5 text-sm font-bold text-white hover:bg-rose-900 transition shadow-sm cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Place Order &amp; Track Delivery
              </button>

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

      {/* Place Order Modal */}
      {orderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handlePlaceOrder}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Place Order
                </h3>
                <p className="text-xs text-slate-500">
                  {product.name} • {selectedVariant.sku} × {quantity}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOrderOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {orderError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {orderError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                  placeholder="+91 98250 00000"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={orderCity}
                  onChange={(e) => setOrderCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Delivery Address *
              </label>
              <textarea
                rows={2}
                required
                value={orderAddress}
                onChange={(e) => setOrderAddress(e.target.value)}
                placeholder="Plot/House No., Street, Landmark"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Preferred Store
                </label>
                <select
                  value={orderStoreId}
                  onChange={(e) => setOrderStoreId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                >
                  {STORE_LOCATIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Payment Mode
                </label>
                <select
                  value={orderPayMethod}
                  onChange={(e) =>
                    setOrderPayMethod(e.target.value as "COD" | "ONLINE")
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                >
                  <option value="COD">COD (Cash on Delivery)</option>
                  <option value="ONLINE">Online (UPI / Bank Ref)</option>
                </select>
              </div>
            </div>

            {orderPayMethod === "ONLINE" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  UPI / Bank Ref # (optional now)
                </label>
                <input
                  type="text"
                  value={orderPayRef}
                  onChange={(e) => setOrderPayRef(e.target.value)}
                  placeholder="UPI/..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm">
              <span className="text-slate-600">Estimated Total</span>
              <span className="font-extrabold text-slate-900">
                {selectedVariant.mrp !== null
                  ? formatINR(selectedVariant.mrp * quantity)
                  : "On Confirmation"}
              </span>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full rounded-xl bg-rose-800 px-4 py-3 text-sm font-bold text-white hover:bg-rose-900 disabled:opacity-60 cursor-pointer"
            >
              {placingOrder ? "Placing Order..." : "Confirm Order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
