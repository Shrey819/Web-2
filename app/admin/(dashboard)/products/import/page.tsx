import { getStoreDb } from "@/lib/admin-store";
import { ProductImportClient } from "@/components/admin/ProductImportClient";

export const dynamic = "force-dynamic";

export default async function AdminProductImportPage() {
  const db = await getStoreDb();
  return (
    <ProductImportClient brands={db.brands} categories={db.categories} />
  );
}
