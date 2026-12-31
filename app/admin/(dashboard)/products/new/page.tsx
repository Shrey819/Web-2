import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const db = await getStoreDb();
  return (
    <ProductFormClient
      mode="create"
      categories={db.categories}
      brands={db.brands}
    />
  );
}
