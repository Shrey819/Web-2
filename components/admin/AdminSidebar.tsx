"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FileSpreadsheet,
  FolderTree,
  Award,
  ShoppingBag,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AdminSidebarProps {
  adminName: string;
  adminEmail: string;
}

const NAV_GROUPS = [
  {
    label: "Dashboard",
    items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "Catalog & Inventory",
    items: [
      { href: "/admin/products", label: "All Products", icon: Package, exact: true },
      { href: "/admin/products/new", label: "Add Product", icon: PlusCircle, exact: true },
      {
        href: "/admin/products/import",
        label: "Excel Import / Export",
        icon: FileSpreadsheet,
        exact: true,
      },
    ],
  },
  {
    label: "Organization",
    items: [
      { href: "/admin/categories", label: "Categories", icon: FolderTree, exact: true },
      {
        href: "/admin/categories/brands",
        label: "Brands (Sub-option)",
        icon: Award,
        exact: true,
      },
    ],
  },
  {
    label: "Sales & Customers",
    items: [
      { href: "/admin/orders", label: "Orders (COD & Online)", icon: ShoppingBag, exact: true },
      { href: "/admin/customers", label: "Customers", icon: Users, exact: true },
    ],
  },
];

export function AdminSidebar({ adminName, adminEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <Link href="/admin" onClick={() => setMobileOpen(false)}>
          <BrandLogo variant="dark" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-rose-800 text-white shadow-sm"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="rounded-xl bg-slate-900/90 px-3 py-2.5 border border-slate-800">
          <p className="text-xs font-bold text-white truncate">{adminName}</p>
          <p className="text-[11px] text-slate-400 truncate">{adminEmail}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950 hover:text-rose-200 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-slate-950 text-white px-4 py-3 border-b border-slate-800">
        <BrandLogo variant="dark" size="sm" />
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold"
        >
          <Menu className="h-4 w-4" />
          Admin Menu
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-slate-950 text-white h-full z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-slate-950 text-white border-r border-slate-800 min-h-screen">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>
    </>
  );
}
