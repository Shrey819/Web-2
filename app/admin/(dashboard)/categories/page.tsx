import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { CategoriesClient } from "@/components/admin/CategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const db = await getStoreDb();
  return (
    <CategoriesClient
      initialCategories={db.categories}
      initialBrands={db.brands}
      initialProducts={db.products}
    />
  );
}
