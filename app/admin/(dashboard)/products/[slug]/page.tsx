import { notFound } from "next/navigation";
import { getStoreDb } from "@/lib/admin-store";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await getStoreDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <ProductFormClient
      mode="edit"
      initialProduct={product}
      categories={db.categories}
      brands={db.brands}
    />
  );
}
