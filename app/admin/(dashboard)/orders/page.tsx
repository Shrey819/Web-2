import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { STORE_LOCATIONS } from "@/data/stores";
import { OrdersClient } from "@/components/admin/OrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const db = await getStoreDb();
  return <OrdersClient initialOrders={db.orders} stores={STORE_LOCATIONS} />;
}
