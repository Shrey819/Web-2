"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Plus,
  Copy,
  Trash2,
  ClipboardPaste,
  CheckCircle2,
  AlertCircle,
  Upload,
  Star,
  ImagePlus,
} from "lucide-react";
import type { Brand, ProductVariant } from "@/types/catalog";
import type { CategoryRecord, ProductRecord } from "@/types/admin";

interface ProductFormClientProps {
  mode: "create" | "edit";
  initialProduct?: ProductRecord;
  categories: CategoryRecord[];
  brands: Brand[];
}

function emptyVariant(): ProductVariant {
  return {
    code: "",
    sku: "",
    group: "",
    dimensions: "",
    finish: "",
    packing: "",
    capacity: "",
    mrp: null,
    dlrRate: undefined,
  };
}

export function ProductFormClient({
  mode,
  initialProduct,
  categories,
  brands,
}: ProductFormClientProps) {
  const router = useRouter();
  const defaultCat = initialProduct?.categorySlug || categories[0]?.slug || "";
  const defaultCatObj = categories.find((c) => c.slug === defaultCat);

  const [name, setName] = useState(initialProduct?.name || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [brandSlug, setBrandSlug] = useState(
    initialProduct?.brandSlug || brands[0]?.slug || ""
  );
  const [categorySlug, setCategorySlug] = useState(defaultCat);
  const [subCategory, setSubCategory] = useState(
    initialProduct?.subCategory || defaultCatObj?.subCategories[0] || ""
  );
  const [wefDate, setWefDate] = useState(initialProduct?.wefDate || "2026-01-01");
  const [cataloguePage, setCataloguePage] = useState(
    initialProduct?.cataloguePage || "Manual"
  );
  const [imageUrl, setImageUrl] = useState(initialProduct?.imageUrl || "");
  const [images, setImages] = useState<string[]>(
    initialProduct?.images?.length
      ? initialProduct.images
      : initialProduct?.imageUrl
      ? [initialProduct.imageUrl]
      : []
  );
  const [manualUrlInput, setManualUrlInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription || ""
  );
  const [highlightsText, setHighlightsText] = useState(
    initialProduct?.highlights.join("\n") || ""
  );
  const [featured, setFeatured] = useState(Boolean(initialProduct?.featured));
  const [variants, setVariants] = useState<ProductVariant[]>(
    initialProduct?.variants?.length ? initialProduct.variants : [emptyVariant()]
  );

  const [pasteBoxOpen, setPasteBoxOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const currentCat = categories.find((c) => c.slug === categorySlug);
  const subOptions = currentCat?.subCategories || [];

  function handleCategoryChange(newSlug: string) {
    setCategorySlug(newSlug);
    const cat = categories.find((c) => c.slug === newSlug);
    if (cat && cat.subCategories.length > 0) {
      setSubCategory(cat.subCategories[0]);
    }
  }

  function updateVariant(idx: number, patch: Partial<ProductVariant>) {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, ...patch } : v))
    );
  }

  function duplicateVariant(idx: number) {
    setVariants((prev) => {
      const copy = { ...prev[idx], sku: prev[idx].sku ? `${prev[idx].sku}-COPY` : "" };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  }

  function removeVariant(idx: number) {
    setVariants((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  }

  function handlePasteRows() {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: ProductVariant[] = lines.map((line, idx) => {
      const cols = line.includes("\t") ? line.split("\t") : line.split(",");
      const mrpNum = Number(cols[6]);
      const dlrNum = Number(cols[7]);
      return {
        code: cols[0]?.trim() || undefined,
        sku: cols[1]?.trim() || `SKU-${Date.now()}-${idx + 1}`,
        dimensions: cols[2]?.trim() || undefined,
        finish: cols[3]?.trim() || undefined,
        packing: cols[4]?.trim() || undefined,
        capacity: cols[5]?.trim() || undefined,
        mrp: !isNaN(mrpNum) && cols[6]?.trim() ? mrpNum : null,
        dlrRate: !isNaN(dlrNum) && cols[7]?.trim() ? dlrNum : undefined,
      };
    });

    setVariants((prev) =>
      prev.length === 1 && !prev[0].sku && !prev[0].dimensions
        ? parsed
        : [...prev, ...parsed]
    );
    setPasteText("");
    setPasteBoxOpen(false);
  }

  async function handleMultiImageUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setUploadingImages(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed.");
        return;
      }
      const next = [...images, ...(data.urls as string[])];
      setImages(next);
      if (!imageUrl && next[0]) setImageUrl(next[0]);
    } catch {
      setError("Network error uploading images.");
    } finally {
      setUploadingImages(false);
    }
  }

  function addManualImageUrl() {
    const u = manualUrlInput.trim();
    if (!u) return;
    const next = images.includes(u) ? images : [...images, u];
    setImages(next);
    if (!imageUrl) setImageUrl(u);
    setManualUrlInput("");
  }

  function setPrimaryImage(url: string) {
    setImageUrl(url);
    setImages((prev) => [url, ...prev.filter((u) => u !== url)]);
  }

  function removeImage(url: string) {
    const next = images.filter((u) => u !== url);
    setImages(next);
    if (imageUrl === url) {
      setImageUrl(next[0] || "");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSavedMsg("");
    setSaving(true);

    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: initialProduct?.id,
          originalSlug: initialProduct?.slug,
          name,
          slug,
          brandSlug,
          categorySlug,
          subCategory,
          wefDate,
          cataloguePage,
          imageUrl: imageUrl || images[0] || "",
          images,
          shortDescription,
          highlights: highlightsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          featured,
          variants,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save product.");
        setSaving(false);
        return;
      }

      setSavedMsg("Product saved successfully!");
      if (mode === "create") {
        router.push("/admin/products");
        router.refresh();
      } else {
        setSaving(false);
        router.refresh();
      }
    } catch {
      setError("Network error while saving.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-800 hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            {mode === "create" ? "Add New Product" : `Edit: ${initialProduct?.name}`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "edit" && initialProduct?.slug && (
            <Link
              href={`/product/${initialProduct.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-800 transition"
            >
              View Live →
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-900 disabled:opacity-60 transition cursor-pointer shadow-sm"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedMsg}
        </div>
      )}

      {/* Section 1: Identity & Placement */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900">
          1. Product Identity, Category &amp; Brand
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Fevicol SH Synthetic Resin Adhesive"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              URL Slug (auto if blank)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="fevicol-sh"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Brand *
            </label>
            <select
              value={brandSlug}
              onChange={(e) => setBrandSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            >
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Category *
            </label>
            <select
              value={categorySlug}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Sub-Category *
            </label>
            {subOptions.length > 0 ? (
              <select
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              >
                {subOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              W.E.F. Date
            </label>
            <input
              type="text"
              value={wefDate}
              onChange={(e) => setWefDate(e.target.value)}
              placeholder="2026-01-01"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Catalogue Page Ref
            </label>
            <input
              type="text"
              value={cataloguePage}
              onChange={(e) => setCataloguePage(e.target.value)}
              placeholder="P-02"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Featured on Homepage
            </label>
          </div>
        </div>
      </div>

      {/* Section 2: Multi-Image Upload, Description & Highlights */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              2. Product Gallery (Cloudinary Multi-Upload), Description &amp; Highlights
            </h2>
            <p className="text-xs text-slate-500">
              Select multiple images at once to upload to Cloudinary, or paste existing asset URLs.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            {uploadingImages ? "Uploading..." : "Upload Multiple Images"}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploadingImages}
              onChange={(e) => handleMultiImageUpload(e.target.files)}
              className="hidden"
            />
          </label>
        </div>

        {/* Uploaded Images Grid */}
        {images.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {images.map((url, idx) => {
              const isPrimary = url === (imageUrl || images[0]);
              return (
                <div
                  key={url + idx}
                  className={`relative rounded-xl border p-1.5 bg-slate-50 ${
                    isPrimary ? "border-rose-600 ring-2 ring-rose-100" : "border-slate-200"
                  }`}
                >
                  <img
                    src={url}
                    alt={`Product ${idx + 1}`}
                    className="h-24 w-full object-contain rounded-lg bg-white"
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(url)}
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                        isPrimary
                          ? "bg-rose-800 text-white"
                          : "bg-white border border-slate-200 text-slate-600 hover:text-rose-800"
                      }`}
                    >
                      <Star className="h-2.5 w-2.5" />
                      {isPrimary ? "Primary" : "Set Main"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="rounded-md p-1 text-slate-400 hover:text-rose-700 cursor-pointer"
                      title="Remove image"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <ImagePlus className="h-4 w-4 text-slate-400" />
            No images yet. Click &ldquo;Upload Multiple Images&rdquo; or add an asset URL below.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Add Image URL Manually
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualUrlInput}
                onChange={(e) => setManualUrlInput(e.target.value)}
                placeholder="/catalogue-assets/adhesive_p02_x72.png or https://..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addManualImageUrl}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-rose-300"
              >
                Add
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Short Description
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="High-strength synthetic resin wood adhesive..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Key Highlights (one per line)
          </label>
          <textarea
            rows={3}
            value={highlightsText}
            onChange={(e) => setHighlightsText(e.target.value)}
            placeholder={"High bond strength\nWaterproof D3 grade\nFast setting"}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {/* Section 3: Variant / Size Matrix Builder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              3. Size / Finish / SKU Matrix ({variants.length})
            </h2>
            <p className="text-xs text-slate-500">
              Add all sizes &amp; finishes under this product. Use Duplicate Row or Paste from Excel for fast entry.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPasteBoxOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:border-rose-300 cursor-pointer"
            >
              <ClipboardPaste className="h-3.5 w-3.5 text-rose-800" />
              Paste from Excel
            </button>
            <button
              type="button"
              onClick={() => setVariants((prev) => [...prev, emptyVariant()])}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Size Row
            </button>
          </div>
        </div>

        {pasteBoxOpen && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 space-y-2.5">
            <p className="text-xs font-semibold text-slate-800">
              Paste tab-separated or comma-separated rows:{" "}
              <code className="font-mono text-rose-800">
                Code, SKU, Dimensions, Finish, Packing, Capacity, MRP, DLR Rate
              </code>
            </p>
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"FSH-1KG\tPID-FSH-1KG\t1 Kg\tWhite\t12 Pcs/Box\t1 Kg\t340\t285"}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPasteBoxOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePasteRows}
                className="rounded-lg bg-rose-800 px-3 py-1.5 text-xs font-bold text-white"
              >
                Append Rows
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="px-2 py-2">Code</th>
                <th className="px-2 py-2">SKU *</th>
                <th className="px-2 py-2">Dimensions / Size</th>
                <th className="px-2 py-2">Finish</th>
                <th className="px-2 py-2">Packing</th>
                <th className="px-2 py-2">MRP (₹)</th>
                <th className="px-2 py-2">DLR (₹)</th>
                <th className="px-2 py-2 text-right">Row</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {variants.map((v, idx) => (
                <tr key={idx}>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={v.code || ""}
                      onChange={(e) => updateVariant(idx, { code: e.target.value })}
                      placeholder="Code"
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => updateVariant(idx, { sku: e.target.value })}
                      placeholder="SKU"
                      className="w-32 rounded-lg border border-slate-200 px-2 py-1.5 font-mono"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={v.dimensions || ""}
                      onChange={(e) =>
                        updateVariant(idx, { dimensions: e.target.value })
                      }
                      placeholder='e.g. 20" / 1 Kg'
                      className="w-32 rounded-lg border border-slate-200 px-2 py-1.5"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={v.finish || ""}
                      onChange={(e) => updateVariant(idx, { finish: e.target.value })}
                      placeholder="Finish"
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={v.packing || ""}
                      onChange={(e) => updateVariant(idx, { packing: e.target.value })}
                      placeholder="Packing"
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      value={v.mrp ?? ""}
                      onChange={(e) =>
                        updateVariant(idx, {
                          mrp: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      placeholder="MRP"
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      value={v.dlrRate ?? ""}
                      onChange={(e) =>
                        updateVariant(idx, {
                          dlrRate:
                            e.target.value === "" ? undefined : Number(e.target.value),
                        })
                      }
                      placeholder="DLR"
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1.5"
                    />
                  </td>
                  <td className="p-1.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => duplicateVariant(idx)}
                      className="p-1.5 text-slate-500 hover:text-slate-900"
                      title="Duplicate row"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeVariant(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-700"
                      title="Remove row"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </form>
  );
}
