import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await getAdminSession())) redirect("/admin/login");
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
