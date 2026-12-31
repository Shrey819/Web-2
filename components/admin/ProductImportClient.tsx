"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import type { Brand } from "@/types/catalog";
import type { CategoryRecord } from "@/types/admin";

interface ProductImportClientProps {
  brands: Brand[];
  categories: CategoryRecord[];
}

interface PreviewResult {
  dryRun: boolean;
  productCount?: number;
  variantCount?: number;
  created?: number;
  updated?: number;
  warnings?: string[];
  preview?: {
    name: string;
    slug: string;
    brandSlug: string;
    categorySlug: string;
    variants: number;
  }[];
}

export function ProductImportClient({
  brands,
  categories,
}: ProductImportClientProps) {
  const [exportBrand, setExportBrand] = useState("");
  const [exportCategory, setExportCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PreviewResult | null>(null);

  const exportUrl = `/api/admin/products/excel?mode=export${
    exportBrand ? `&brand=${encodeURIComponent(exportBrand)}` : ""
  }${exportCategory ? `&category=${encodeURIComponent(exportCategory)}` : ""}`;

  async function runUpload(dryRun: boolean) {
    if (!file) {
      setError("Please select an .xlsx file first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("dryRun", dryRun ? "true" : "false");
      const res = await fetch("/api/admin/products/excel", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Import failed.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error during upload.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-800 hover:underline mb-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
        </Link>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Excel Import &amp; Export
        </h1>
        <p className="text-sm text-slate-500">
          Bulk upload products &amp; size variants from <code>.xlsx</code>, or export your catalog to update MRP/DLR rates in Excel.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export & Template */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700 border border-emerald-100">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                1. Download Template or Export Catalog
              </h2>
              <p className="text-xs text-slate-500">
                Rows sharing the same Product Name automatically group into 1 product with multiple sizes.
              </p>
            </div>
          </div>

          <a
            href="/api/admin/products/excel?mode=template"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/50 transition"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
            Download Sample .xlsx Template
          </a>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Export Existing Products
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={exportBrand}
                onChange={(e) => setExportBrand(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={exportCategory}
                onChange={(e) => setExportCategory(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </div>
            <a
              href={exportUrl}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition"
            >
              <Download className="h-4 w-4" />
              Export Filtered Catalog (.xlsx)
            </a>
          </div>
        </div>

        {/* Upload & Preview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-rose-50 p-2.5 text-rose-800 border border-rose-100">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                2. Upload Excel (.xlsx)
              </h2>
              <p className="text-xs text-slate-500">
                Preview your rows first, then confirm to create or update products.
              </p>
            </div>
          </div>

          <input
            type="file"
            accept=".xlsx"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setResult(null);
              setError("");
            }}
            className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-rose-50 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-rose-800 hover:file:bg-rose-100"
          />

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={loading || !file}
              onClick={() => runUpload(true)}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-rose-300 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Checking..." : "Preview File"}
            </button>
            <button
              type="button"
              disabled={loading || !file}
              onClick={() => runUpload(false)}
              className="flex-1 rounded-xl bg-rose-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-900 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Importing..." : "Confirm & Import"}
            </button>
          </div>
        </div>
      </div>

      {/* Preview / Import Result */}
      {result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {result.dryRun
              ? `Preview Ready: ${result.productCount} products (${result.variantCount} variants)`
              : `Import Complete: ${result.created} created, ${result.updated} updated (${result.variantCount} variants)`}
          </div>

          {result.warnings && result.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" /> Notes / Warnings
              </p>
              {result.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          )}

          {result.preview && result.preview.length > 0 && (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Brand</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Variants</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.preview.map((row) => (
                    <tr key={row.slug}>
                      <td className="px-4 py-2 font-bold text-slate-900">{row.name}</td>
                      <td className="px-4 py-2">{row.brandSlug}</td>
                      <td className="px-4 py-2">{row.categorySlug}</td>
                      <td className="px-4 py-2 font-semibold">{row.variants}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
