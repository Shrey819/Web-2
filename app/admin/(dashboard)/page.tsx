import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Package,
  Layers,
  Award,
  ShoppingBag,
  PlusCircle,
  FileSpreadsheet,
  Banknote,
  CreditCard,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb } from "@/lib/admin-store";
import { STORE_LOCATIONS } from "@/data/stores";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let db;
  try {
    db = await getStoreDb();
  } catch (err) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-rose-200 bg-white p-8 space-y-3 shadow-sm">
        <h1 className="font-display text-xl font-extrabold text-rose-800">
          Database Not Connected
        </h1>
        <p className="text-sm text-slate-600">
          {err instanceof Error ? err.message : "Unable to connect to Neon Postgres."}
        </p>
        <p className="text-xs text-slate-500">
          Add <code className="font-mono text-rose-800">DATABASE_URL</code> and{" "}
          <code className="font-mono text-rose-800">DATABASE_URL_UNPOOLED</code> in your hosting
          dashboard (Render → Environment), then redeploy.
        </p>
      </div>
    );
  }

  const totalProducts = db.products.length;
  const totalVariants = db.products.reduce((acc, p) => acc + p.variants.length, 0);
  const totalCategories = db.categories.length;
  const totalBrands = db.brands.length;
  const totalOrders = db.orders.length;

  const codOrders = db.orders.filter((o) => o.paymentMethod === "COD");
  const onlineOrders = db.orders.filter((o) => o.paymentMethod === "ONLINE");
  const codTotal = codOrders.reduce((s, o) => s + o.subtotal, 0);
  const onlineTotal = onlineOrders.reduce((s, o) => s + o.subtotal, 0);

  const recentOrders = [...db.orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const stats = [
    {
      label: "Total Products",
      value: totalProducts,
      sub: `${totalVariants} size/finish SKUs`,
      icon: Package,
      href: "/admin/products",
      color: "bg-rose-50 text-rose-800 border-rose-100",
    },
    {
      label: "Categories",
      value: totalCategories,
      sub: `${db.categories.reduce((s, c) => s + c.subCategories.length, 0)} sub-categories`,
      icon: Layers,
      href: "/admin/categories",
      color: "bg-amber-50 text-amber-800 border-amber-100",
    },
    {
      label: "Partner Brands",
      value: totalBrands,
      sub: `${db.brands.filter((b) => b.featured).length} featured brands`,
      icon: Award,
      href: "/admin/categories/brands",
      color: "bg-indigo-50 text-indigo-800 border-indigo-100",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      sub: `${codOrders.length} COD • ${onlineOrders.length} Online`,
      icon: ShoppingBag,
      href: "/admin/orders",
      color: "bg-emerald-50 text-emerald-800 border-emerald-100",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-500">
            Build 11 by Matel Group — Catalog, Brand &amp; Order Control Center
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/products/import"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-rose-300 hover:text-rose-800 transition shadow-xs"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
            Excel Import / Export
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-900 transition shadow-sm"
          >
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-rose-300 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
                </div>
                <div className={`rounded-xl border p-2.5 ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* COD vs Online + Store Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Payment Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Payment Mode Split
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-rose-800 hover:underline"
            >
              View Orders →
            </Link>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-100 p-2 text-amber-800">
                  <Banknote className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Cash on Delivery (COD)</p>
                  <p className="text-xs text-slate-500">{codOrders.length} orders</p>
                </div>
              </div>
              <p className="font-display text-base font-extrabold text-slate-900">
                ₹{codTotal.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-100 p-2 text-emerald-800">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Online Payment (UPI/NEFT)</p>
                  <p className="text-xs text-slate-500">{onlineOrders.length} orders</p>
                </div>
              </div>
              <p className="font-display text-base font-extrabold text-slate-900">
                ₹{onlineTotal.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        {/* Store Routing Summary */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Store-Wise Order Distribution
            </h2>
            <span className="text-xs text-slate-500">3 Stores • 2 Cities</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {STORE_LOCATIONS.map((store) => {
              const storeOrders = db.orders.filter((o) => o.storeId === store.id);
              const revenue = storeOrders.reduce((s, o) => s + o.subtotal, 0);
              return (
                <div
                  key={store.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                    <MapPin className="h-3.5 w-3.5" />
                    {store.city}
                  </div>
                  <p className="text-sm font-bold text-slate-900">{store.name}</p>
                  <p className="text-xs text-slate-500">
                    {storeOrders.length} orders • ₹{revenue.toLocaleString("en-IN")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-rose-800 hover:underline"
          >
            Manage All Orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-900">
                    {ord.orderNumber}
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900">{ord.customerName}</p>
                    <p className="text-xs text-slate-500">{ord.city}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        ord.paymentMethod === "COD"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {ord.paymentMethod}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs font-semibold text-slate-700">
                    {ord.status.replace(/_/g, " ")}
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-slate-900">
                    ₹{ord.subtotal.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
