import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { ProductImportClient } from "@/components/admin/ProductImportClient";

export const dynamic = "force-dynamic";

export default async function AdminProductImportPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const db = await getStoreDb();
  return (
    <ProductImportClient brands={db.brands} categories={db.categories} />
  );
}
