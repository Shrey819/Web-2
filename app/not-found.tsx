import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-800 mb-6">
        <PackageSearch className="h-8 w-8" />
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
        Page or Product Not Found
      </h1>
      <p className="text-slate-600 mb-8 max-w-md mx-auto">
        The product or catalogue section you are looking for is not available. Browse our full
        hardware &amp; adhesive catalogue instead.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-900 transition"
        >
          Browse All Products
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
