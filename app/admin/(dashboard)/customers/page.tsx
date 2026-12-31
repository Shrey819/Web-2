import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { getAllUsersWithStats } from "@/lib/admin-store";
import { CustomersClient } from "@/components/admin/CustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  const customers = await getAllUsersWithStats();
  return <CustomersClient initialCustomers={customers} />;
}
