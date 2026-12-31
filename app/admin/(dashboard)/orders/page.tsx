import { getStoreDb } from "@/lib/admin-store";
import { STORE_LOCATIONS } from "@/data/stores";
import { OrdersClient } from "@/components/admin/OrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const db = await getStoreDb();
  return <OrdersClient initialOrders={db.orders} stores={STORE_LOCATIONS} />;
}
