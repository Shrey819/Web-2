import { getAllUsersWithStats } from "@/lib/admin-store";
import { CustomersClient } from "@/components/admin/CustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getAllUsersWithStats();
  return <CustomersClient initialCustomers={customers} />;
}
