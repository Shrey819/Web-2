import { getStoreDb } from "@/lib/admin-store";
import { CategoriesClient } from "@/components/admin/CategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const db = await getStoreDb();
  return (
    <CategoriesClient
      initialCategories={db.categories}
      initialBrands={db.brands}
      initialProducts={db.products}
    />
  );
}
