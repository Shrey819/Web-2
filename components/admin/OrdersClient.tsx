"use client";

import { useMemo, useState } from "react";
import {
  Banknote,
  CreditCard,
  Search,
  MapPin,
  Phone,
  X,
  MessageCircle,
  Save,
  Clock,
  Truck,
  CheckCircle2,
  Plus,
  Calendar,
} from "lucide-react";
import type { StoreLocation } from "@/types/catalog";
import type {
  OrderPaymentMethod,
  OrderPaymentStatus,
  OrderRecord,
  OrderStatus,
} from "@/types/admin";

interface OrdersClientProps {
  initialOrders: OrderRecord[];
  stores: StoreLocation[];
}

const ORDER_STATUSES: OrderStatus[] = [
  "QUOTE_REQUESTED",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES: OrderPaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

type DeliveryTab = "ALL" | "PENDING" | "IN_PROCESS" | "FULFILLED" | "CANCELLED";

function matchesDeliveryTab(status: OrderStatus, tab: DeliveryTab): boolean {
  if (tab === "ALL") return true;
  if (tab === "PENDING") return status === "QUOTE_REQUESTED" || status === "CONFIRMED";
  if (tab === "IN_PROCESS") {
    return (
      status === "PROCESSING" ||
      status === "READY_FOR_PICKUP" ||
      status === "DISPATCHED"
    );
  }
  if (tab === "FULFILLED") return status === "DELIVERED";
  return status === "CANCELLED";
}

function fulfillmentBadge(status: OrderStatus) {
  if (status === "DELIVERED") {
    return { label: "Fulfilled", cls: "bg-emerald-100 text-emerald-800" };
  }
  if (status === "CANCELLED") {
    return { label: "Cancelled", cls: "bg-slate-200 text-slate-700" };
  }
  if (
    status === "PROCESSING" ||
    status === "READY_FOR_PICKUP" ||
    status === "DISPATCHED"
  ) {
    return { label: `In Process (${status.replace(/_/g, " ")})`, cls: "bg-blue-100 text-blue-800" };
  }
  return { label: `Pending (${status.replace(/_/g, " ")})`, cls: "bg-amber-100 text-amber-800" };
}

export function OrdersClient({ initialOrders, stores }: OrdersClientProps) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [paymentTab, setPaymentTab] = useState<"ALL" | OrderPaymentMethod>("ALL");
  const [deliveryTab, setDeliveryTab] = useState<DeliveryTab>("ALL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [showNew, setShowNew] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    city: "Rajkot",
    address: "Store Pickup",
    storeId: stores[0]?.id || "matel-hardware-rajkot",
    paymentMethod: "COD" as OrderPaymentMethod,
    productName: "",
    sku: "",
    qty: 1,
    unitPrice: 0,
    expectedDeliveryDate: "",
    deliveryNote: "",
  });

  const storeMap = useMemo(
    () => new Map(stores.map((s) => [s.id, `${s.name} (${s.city})`])),
    [stores]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (paymentTab !== "ALL" && o.paymentMethod !== paymentTab) return false;
      if (!matchesDeliveryTab(o.status, deliveryTab)) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        (o.customerEmail || "").toLowerCase().includes(q) ||
        (o.customerCode || "").toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    });
  }, [orders, paymentTab, deliveryTab, query]);

  const selected = orders.find((o) => o.id === selectedId) || null;

  async function patchOrder(
    id: string,
    patch: Partial<
      Pick<
        OrderRecord,
        | "status"
        | "paymentMethod"
        | "paymentStatus"
        | "paymentRef"
        | "storeId"
        | "notes"
        | "expectedDeliveryDate"
        | "deliveryNote"
      >
    >
  ) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateManualOrder(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders);
        setShowNew(false);
        setNewOrder({
          customerName: "",
          customerPhone: "",
          customerEmail: "",
          city: "Rajkot",
          address: "Store Pickup",
          storeId: stores[0]?.id || "matel-hardware-rajkot",
          paymentMethod: "COD",
          productName: "",
          sku: "",
          qty: 1,
          unitPrice: 0,
          expectedDeliveryDate: "",
          deliveryNote: "",
        });
      }
    } finally {
      setSaving(false);
    }
  }

  function whatsappUrlFor(order: OrderRecord) {
    const phone = order.customerPhone.replace(/[^0-9]/g, "");
    const eta = order.expectedDeliveryDate ? ` ETA: ${order.expectedDeliveryDate}.` : "";
    const text = encodeURIComponent(
      `Hello ${order.customerName}, update on your Build 11 order ${order.orderNumber} (₹${order.subtotal.toLocaleString(
        "en-IN"
      )} • ${order.paymentMethod}): Current status is ${order.status.replace(
        /_/g,
        " "
      )}.${eta}`
    );
    return `https://wa.me/${phone}?text=${text}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Orders &amp; Delivery Fulfillment
          </h1>
          <p className="text-sm text-slate-500">
            Manage pending deliveries, in-process orders, fulfilled deliveries, COD &amp; Online payment status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-900 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Manual Order
        </button>
      </div>

      {/* Delivery Summary Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            tab: "PENDING" as const,
            label: "Pending Delivery",
            count: orders.filter((o) => matchesDeliveryTab(o.status, "PENDING")).length,
            icon: Clock,
            cls: "border-amber-200 bg-amber-50/70 text-amber-900",
          },
          {
            tab: "IN_PROCESS" as const,
            label: "In Process",
            count: orders.filter((o) => matchesDeliveryTab(o.status, "IN_PROCESS")).length,
            icon: Truck,
            cls: "border-blue-200 bg-blue-50/70 text-blue-900",
          },
          {
            tab: "FULFILLED" as const,
            label: "Fulfilled / Delivered",
            count: orders.filter((o) => matchesDeliveryTab(o.status, "FULFILLED")).length,
            icon: CheckCircle2,
            cls: "border-emerald-200 bg-emerald-50/70 text-emerald-900",
          },
          {
            tab: "ALL" as const,
            label: "All Orders",
            count: orders.length,
            icon: Banknote,
            cls: "border-slate-200 bg-white text-slate-900",
          },
        ].map((card) => {
          const Icon = card.icon;
          const active = deliveryTab === card.tab;
          return (
            <button
              key={card.tab}
              type="button"
              onClick={() => setDeliveryTab(card.tab)}
              className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                card.cls
              } ${active ? "ring-2 ring-rose-700" : ""}`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{card.label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold">{card.count}</p>
            </button>
          );
        })}
      </div>

      {/* Create Manual Order Form */}
      {showNew && (
        <form
          onSubmit={handleCreateManualOrder}
          className="rounded-2xl border border-rose-200 bg-white p-5 space-y-4 shadow-sm"
        >
          <h2 className="font-display text-base font-bold text-slate-900">
            Create Manual / Walk-in Order
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Customer Name *"
              value={newOrder.customerName}
              onChange={(e) => setNewOrder({ ...newOrder, customerName: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="tel"
              required
              placeholder="Customer Phone *"
              value={newOrder.customerPhone}
              onChange={(e) => setNewOrder({ ...newOrder, customerPhone: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="email"
              placeholder="Customer Email (links to /account)"
              value={newOrder.customerEmail}
              onChange={(e) => setNewOrder({ ...newOrder, customerEmail: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Item / Product Name *"
              value={newOrder.productName}
              onChange={(e) => setNewOrder({ ...newOrder, productName: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={1}
              placeholder="Qty"
              value={newOrder.qty}
              onChange={(e) => setNewOrder({ ...newOrder, qty: Number(e.target.value) })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              placeholder="Unit Price (₹)"
              value={newOrder.unitPrice}
              onChange={(e) => setNewOrder({ ...newOrder, unitPrice: Number(e.target.value) })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <select
              value={newOrder.paymentMethod}
              onChange={(e) =>
                setNewOrder({ ...newOrder, paymentMethod: e.target.value as OrderPaymentMethod })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="COD">COD</option>
              <option value="ONLINE">ONLINE (UPI/NEFT)</option>
            </select>
            <input
              type="date"
              value={newOrder.expectedDeliveryDate}
              onChange={(e) =>
                setNewOrder({ ...newOrder, expectedDeliveryDate: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="City"
              value={newOrder.city}
              onChange={(e) => setNewOrder({ ...newOrder, city: e.target.value })}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-rose-800 px-4 py-2 text-xs font-bold text-white"
            >
              Save Order
            </button>
          </div>
        </form>
      )}

      {/* Payment Filter Bar & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-bold">
          {(["ALL", "COD", "ONLINE"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPaymentTab(tab)}
              className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                paymentTab === tab
                  ? "bg-rose-800 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "ALL"
                ? `All Payments`
                : tab === "COD"
                ? `COD (${orders.filter((o) => o.paymentMethod === "COD").length})`
                : `Online (${orders.filter((o) => o.paymentMethod === "ONLINE").length})`}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, name, email, Customer ID..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Store</th>
                <th className="px-5 py-3">Payment Mode</th>
                <th className="px-5 py-3">Delivery Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ord) => {
                const badge = fulfillmentBadge(ord.status);
                return (
                  <tr
                    key={ord.id}
                    onClick={() => setSelectedId(ord.id)}
                    className="hover:bg-rose-50/40 cursor-pointer transition"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900">
                      {ord.orderNumber}
                      {ord.customerCode && (
                        <p className="text-[10px] text-rose-700 font-semibold mt-0.5">
                          ID: {ord.customerCode}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{ord.customerName}</p>
                      <p className="text-xs text-slate-500">
                        {ord.city} • {ord.customerPhone}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {storeMap.get(ord.storeId) || ord.storeId}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            ord.paymentMethod === "COD"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {ord.paymentMethod === "COD" ? (
                            <Banknote className="h-3 w-3" />
                          ) : (
                            <CreditCard className="h-3 w-3" />
                          )}
                          {ord.paymentMethod}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {ord.paymentStatus}
                          {ord.paymentRef ? ` • ${ord.paymentRef}` : ""}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                      {ord.expectedDeliveryDate && (
                        <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> ETA: {ord.expectedDeliveryDate}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-slate-900">
                      ₹{ord.subtotal.toLocaleString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-xs font-bold text-rose-800">
                    {selected.orderNumber}
                  </p>
                  {selected.customerCode && (
                    <span className="rounded-md bg-rose-50 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-800 border border-rose-100">
                      {selected.customerCode}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  {selected.customerName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {selected.customerPhone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {selected.city}
                  </span>
                </p>
                {selected.customerEmail && (
                  <p className="text-xs text-slate-500 mt-0.5">{selected.customerEmail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 1-Click Fulfillment Actions */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Quick Delivery Fulfillment
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchOrder(selected.id, { status: "PROCESSING" })}
                  className="rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] font-bold text-blue-800 hover:bg-blue-100 cursor-pointer"
                >
                  Mark In Process
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => patchOrder(selected.id, { status: "DISPATCHED" })}
                  className="rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100 cursor-pointer"
                >
                  Mark Dispatched
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    patchOrder(selected.id, {
                      status: "DELIVERED",
                      paymentStatus:
                        selected.paymentMethod === "COD"
                          ? "PAID"
                          : selected.paymentStatus,
                    })
                  }
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  Mark Fulfilled
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700">
              <p className="font-bold text-slate-900 mb-1">Delivery / Billing Address</p>
              <p>{selected.address}</p>
            </div>

            {/* Editable Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Order Status
                </label>
                <select
                  disabled={saving}
                  value={selected.status}
                  onChange={(e) =>
                    patchOrder(selected.id, { status: e.target.value as OrderStatus })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Fulfillment Store
                </label>
                <select
                  disabled={saving}
                  value={selected.storeId}
                  onChange={(e) =>
                    patchOrder(selected.id, { storeId: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Payment Method
                </label>
                <select
                  disabled={saving}
                  value={selected.paymentMethod}
                  onChange={(e) =>
                    patchOrder(selected.id, {
                      paymentMethod: e.target.value as OrderPaymentMethod,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  <option value="COD">COD (Cash on Delivery)</option>
                  <option value="ONLINE">ONLINE (UPI / NEFT)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Payment Status
                </label>
                <select
                  disabled={saving}
                  value={selected.paymentStatus}
                  onChange={(e) =>
                    patchOrder(selected.id, {
                      paymentStatus: e.target.value as OrderPaymentStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  {PAYMENT_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Expected Delivery Date & Customer-Visible Delivery Note */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Expected Delivery Date (shown on Customer Account)
                </label>
                <input
                  type="date"
                  key={`eta-${selected.id}`}
                  defaultValue={selected.expectedDeliveryDate || ""}
                  id="eta-input"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Delivery Update Note (visible to Customer)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    key={`dnote-${selected.id}`}
                    defaultValue={selected.deliveryNote || ""}
                    id="dnote-input"
                    placeholder="e.g. Dispatched via tempo, driver +91..."
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      const etaEl = document.getElementById("eta-input") as HTMLInputElement | null;
                      const noteEl = document.getElementById("dnote-input") as HTMLInputElement | null;
                      patchOrder(selected.id, {
                        expectedDeliveryDate: etaEl?.value || "",
                        deliveryNote: noteEl?.value || "",
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" /> Save
                  </button>
                </div>
              </div>
            </div>

            {selected.paymentMethod === "ONLINE" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  UPI / Bank Reference #
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    key={`pref-${selected.id}`}
                    defaultValue={selected.paymentRef || ""}
                    id="payment-ref-input"
                    placeholder="UPI/..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById(
                        "payment-ref-input"
                      ) as HTMLInputElement | null;
                      patchOrder(selected.id, { paymentRef: el?.value || "" });
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                  >
                    <Save className="h-3.5 w-3.5" /> Save
                  </button>
                </div>
              </div>
            )}

            {/* Items */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Order Items ({selected.items.length})
              </h3>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {selected.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{item.productName}</p>
                      <p className="text-slate-500">
                        {item.brandName} • SKU: {item.sku}
                        {item.dimensions ? ` • ${item.dimensions}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">
                        ₹{item.lineTotal.toLocaleString("en-IN")}
                      </p>
                      <p className="text-slate-500">
                        {item.qty} × ₹{item.unitPrice.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-2 text-sm font-extrabold text-slate-900">
                <span>Total</span>
                <span>₹{selected.subtotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <a
              href={whatsappUrlFor(selected)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <MessageCircle className="h-4 w-4" />
              Send Delivery Update on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
