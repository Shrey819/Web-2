"use client";

import { useMemo, useState } from "react";
import { Search, Users, Heart, ShoppingBag } from "lucide-react";
import type { UserRecord } from "@/types/admin";

export function CustomersClient({
  initialCustomers,
}: {
  initialCustomers: UserRecord[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialCustomers;
    return initialCustomers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.customerCode.toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q)
    );
  }, [initialCustomers, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Customers ({filtered.length})
          </h1>
          <p className="text-sm text-slate-500">
            Registered Email &amp; Google accounts with unique Customer IDs, liked products &amp; orders.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Customer ID, name, email..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Users className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-600">
              No registered customers yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Customer ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Auth Provider</th>
                  <th className="px-5 py-3">Liked</th>
                  <th className="px-5 py-3">Orders</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-extrabold text-rose-800">
                      {u.customerCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">
                        {u.email}
                        {u.phone ? ` • ${u.phone}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          u.authProvider === "GOOGLE"
                            ? "bg-blue-100 text-blue-800"
                            : u.authProvider === "BOTH"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.authProvider}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                        <Heart className="h-3.5 w-3.5" />
                        {u.wishlistCount ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                        <ShoppingBag className="h-3.5 w-3.5" />
                        {u.ordersCount ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
