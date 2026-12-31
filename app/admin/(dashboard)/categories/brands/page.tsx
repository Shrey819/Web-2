import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { BrandsClient } from "@/components/admin/BrandsClient";

export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const db = await getStoreDb();
  return (
    <BrandsClient
      initialBrands={db.brands}
      initialCategories={db.categories}
      initialProducts={db.products}
    />
  );
}
