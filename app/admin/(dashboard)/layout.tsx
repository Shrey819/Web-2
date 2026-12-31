import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#faf8f5]">
      <AdminSidebar adminName={session.name} adminEmail={session.email} />
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1400px]">
        {children}
      </div>
    </div>
  );
}
