import Image from "next/image";
import {
  Droplets,
  UtensilsCrossed,
  Shirt,
  Wrench,
  Lock,
  Hammer,
  Layers,
} from "lucide-react";
import { BRAND_LOGOS, PRODUCT_IMAGES } from "@/data/media-map";

interface ProductVisualProps {
  productSlug: string;
  brandSlug: string;
  categorySlug: string;
  brandName: string;
  brandColor?: string;
  productName: string;
  variantCount: number;
  imageUrl?: string;
  size?: "sm" | "lg";
}

export function ProductVisual({
  productSlug,
  brandSlug,
  categorySlug,
  brandName,
  brandColor = "#9f1239",
  productName,
  variantCount,
  imageUrl,
  size = "sm",
}: ProductVisualProps) {
  const imageSrc = imageUrl || PRODUCT_IMAGES[productSlug];
  const brandLogoSrc = BRAND_LOGOS[brandSlug];

  const Icon = (() => {
    switch (categorySlug) {
      case "adhesives-sealants":
        return Droplets;
      case "kitchen-fittings":
        return UtensilsCrossed;
      case "wardrobe-solutions":
        return Shirt;
      case "hardware-fittings":
        return Wrench;
      case "locks-security":
        return Lock;
      case "fasteners-screws":
        return Hammer;
      default:
        return Layers;
    }
  })();

  const isLarge = size === "lg";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white flex flex-col items-center justify-center ${
        isLarge ? "min-h-[340px] sm:min-h-[400px] p-8" : "h-52 p-4"
      }`}
    >
      {/* Subtle warm radial backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-stone-50/60 via-white to-slate-50/70" />

      {/* Brand pill (with real brand logo if available) */}
      <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-800 shadow-xs border border-slate-200/80">
        {brandLogoSrc ? (
          <Image
            src={brandLogoSrc}
            alt={brandName}
            width={56}
            height={18}
            className="h-3.5 w-auto object-contain"
          />
        ) : (
          <>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: brandColor }}
            />
            {brandName}
          </>
        )}
      </div>

      {/* Variant count pill */}
      <div className="absolute top-3 right-3 z-20 rounded-full bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
        {variantCount} {variantCount === 1 ? "Size" : "Sizes"}
      </div>

      {/* Product image from PDF or fallback icon */}
      {imageSrc ? (
        <div
          className={`relative z-10 w-full flex items-center justify-center ${
            isLarge ? "h-64 sm:h-72 mt-4" : "h-36 mt-4"
          }`}
        >
          <Image
            src={imageSrc}
            alt={productName}
            fill
            sizes={isLarge ? "(max-width: 1024px) 100vw, 40vw" : "(max-width: 640px) 100vw, 25vw"}
            className="object-contain p-1 group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div
          className={`relative z-10 flex items-center justify-center rounded-2xl border border-slate-200/90 bg-white shadow-sm ${
            isLarge ? "h-28 w-28" : "h-16 w-16"
          }`}
        >
          <Icon
            className={isLarge ? "h-12 w-12" : "h-7 w-7"}
            style={{ color: brandColor }}
          />
        </div>
      )}
    </div>
  );
}
