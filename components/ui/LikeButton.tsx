"use client";

import { useRouter, usePathname } from "next/navigation";
import { Heart } from "lucide-react";
import { useAuthWishlist } from "@/components/providers/AuthWishlistProvider";

interface LikeButtonProps {
  productSlug: string;
  variant?: "overlay" | "button";
}

export function LikeButton({ productSlug, variant = "overlay" }: LikeButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLiked, toggleLike } = useAuthWishlist();
  const liked = isLiked(productSlug);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleLike(productSlug);
    if (res.needsAuth) {
      router.push(`/login?next=${encodeURIComponent(pathname || "/products")}`);
    }
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
          liked
            ? "border-rose-300 bg-rose-50 text-rose-700"
            : "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-800"
        }`}
      >
        <Heart className={`h-4 w-4 ${liked ? "fill-rose-600 text-rose-600" : ""}`} />
        {liked ? "Saved in Liked" : "Save / Like"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={liked ? "Remove from liked products" : "Save to liked products"}
      title={liked ? "Remove from liked" : "Like product"}
      className={`absolute bottom-3 right-3 z-30 h-9 w-9 rounded-full border flex items-center justify-center shadow-sm transition cursor-pointer ${
        liked
          ? "bg-rose-600 border-rose-600 text-white"
          : "bg-white/95 border-slate-200 text-slate-500 hover:text-rose-700 hover:border-rose-300"
      }`}
    >
      <Heart className={`h-4 w-4 ${liked ? "fill-white" : ""}`} />
    </button>
  );
}
