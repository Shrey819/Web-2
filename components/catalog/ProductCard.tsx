import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import type { Brand, Product } from "@/types/catalog";
import type { ProductRecord } from "@/types/admin";
import { getBrandBySlug } from "@/data/products";
import { formatINR, getPriceRange } from "@/lib/utils";
import { ProductVisual } from "@/components/ui/ProductVisual";
import { LikeButton } from "@/components/ui/LikeButton";

interface ProductCardProps {
  product: Product & Partial<Pick<ProductRecord, "imageUrl" | "images">>;
  brand?: Brand;
}

export function ProductCard({ product, brand: brandProp }: ProductCardProps) {
  const brand = brandProp ?? getBrandBySlug(product.brandSlug);
  const { min, max } = getPriceRange(product.variants.map((v) => v.mrp));
  const resolvedImage = product.imageUrl || product.images?.[0];

  const priceDisplay =
    min === null
      ? "Price On Request"
      : min === max
      ? formatINR(min)
      : `${formatINR(min)} – ${formatINR(max)}`;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white p-3.5 hover:border-rose-300 hover:shadow-lg transition-all duration-200"
    >
      <div className="relative">
        <ProductVisual
          productSlug={product.slug}
          brandSlug={product.brandSlug}
          categorySlug={product.categorySlug}
          brandName={brand?.name ?? product.brandSlug}
          brandColor={brand?.badgeColor}
          productName={product.name}
          variantCount={product.variants.length}
          imageUrl={resolvedImage}
        />
        <LikeButton productSlug={product.slug} variant="overlay" />
      </div>

      <div className="flex-1 flex flex-col pt-3.5 px-1">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          <span className="truncate">{product.subCategory}</span>
          <span className="shrink-0 text-slate-400">{product.cataloguePage}</span>
        </div>

        <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 group-hover:text-rose-800 transition line-clamp-2">
          {product.name}
        </h3>

        <p className="mt-1 text-xs text-slate-600 line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Catalogue MRP
            </p>
            <p className="text-sm font-bold text-slate-900">{priceDisplay}</p>
          </div>

          <span className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 group-hover:bg-rose-800 group-hover:text-white transition">
            <Layers className="h-3.5 w-3.5" />
            Sizes
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
