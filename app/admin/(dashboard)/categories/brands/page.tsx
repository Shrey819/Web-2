import { getStoreDb } from "@/lib/admin-store";
import { BrandsClient } from "@/components/admin/BrandsClient";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const db = await getStoreDb();
  return (
    <BrandsClient
      initialBrands={db.brands}
      initialCategories={db.categories}
      initialProducts={db.products}
    />
  );
}
