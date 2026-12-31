import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { ProductsClient } from "@/components/admin/ProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const sp = await searchParams;
  const db = await getStoreDb();
  return (
    <ProductsClient
      initialProducts={db.products}
      categories={db.categories}
      brands={db.brands}
      initialBrandFilter={sp.brand || ""}
    />
  );
}
