import { getStoreDb } from "@/lib/admin-store";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const db = await getStoreDb();
  return (
    <ProductFormClient
      mode="create"
      categories={db.categories}
      brands={db.brands}
    />
  );
}
