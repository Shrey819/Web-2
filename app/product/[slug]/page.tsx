import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getCatalogData } from "@/lib/admin-store";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/catalog/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { products, brands } = await getCatalogData();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const brand = brands.find((b) => b.slug === product.brandSlug);
  return {
    title: `${product.name} (${brand?.name ?? ""})`,
    description: `${product.shortDescription} View all ${product.variants.length} size combinations & MRPs and inquire on WhatsApp.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products, brands, categories } = await getCatalogData();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  const brandMap = new Map(brands.map((b) => [b.slug, b]));
  const brand = brandMap.get(product.brandSlug);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 mb-6">
        <Link href="/" className="hover:text-rose-800">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-rose-800">
          Catalogue
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/products?category=${category.slug}`}
              className="hover:text-rose-800"
            >
              {category.shortName}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900 font-semibold truncate">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} brand={brand} category={category} />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              More in {category?.name ?? "This Category"}
            </h2>
            {category && (
              <Link
                href={`/products?category=${category.slug}`}
                className="text-sm font-semibold text-rose-800 hover:text-rose-950"
              >
                View all
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.slug}
                product={item}
                brand={brandMap.get(item.brandSlug)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
