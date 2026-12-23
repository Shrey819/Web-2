import { ADHESIVE_PRODUCTS } from "./products-adhesives";
import { KITCHEN_WARDROBE_PRODUCTS } from "./products-kitchen-wardrobe";
import { HARDWARE_LOCKS_PRODUCTS } from "./products-hardware-locks";
import { FASTENERS_GLASS_PRODUCTS } from "./products-fasteners-glass";
import { BRANDS } from "./brands";
import { CATEGORIES } from "./categories";
import type { Product } from "@/types/catalog";

export const PRODUCTS: Product[] = [
  ...ADHESIVE_PRODUCTS,
  ...KITCHEN_WARDROBE_PRODUCTS,
  ...HARDWARE_LOCKS_PRODUCTS,
  ...FASTENERS_GLASS_PRODUCTS,
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getBrandBySlug(slug: string) {
  return BRANDS.find((b) => b.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

export function getProductsByBrand(brandSlug: string): Product[] {
  return PRODUCTS.filter((p) => p.brandSlug === brandSlug);
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}

export function getTotalVariantCount(): number {
  return PRODUCTS.reduce((acc, p) => acc + p.variants.length, 0);
}
