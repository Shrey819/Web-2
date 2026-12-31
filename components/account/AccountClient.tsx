"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Copy,
  Check,
  Heart,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  Banknote,
  CreditCard,
  Shield,
  LogOut,
  Trash2,
  ArrowRight,
  Save,
  Calendar,
  AlertCircle,
} from "lucide-react";
import type { Brand } from "@/types/catalog";
import type { OrderRecord, OrderStatus, ProductRecord, UserRecord } from "@/types/admin";
import { STORE_LOCATIONS } from "@/data/stores";
import { useAuthWishlist } from "@/components/providers/AuthWishlistProvider";

interface AccountPayload {
  user: UserRecord;
  orders: OrderRecord[];
  wishlistProducts: ProductRecord[];
  brands: Brand[];
  summary: {
    totalOrders: number;
    pendingDelivery: number;
    inProcess: number;
    fulfilled: number;
    likedCount: number;
  };
}

const TIMELINE_STEPS: { key: string; label: string }[] = [
  { key: "QUOTE_REQUESTED", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PROCESSING", label: "In Process" },
  { key: "DISPATCHED", label: "Dispatched" },
  { key: "DELIVERED", label: "Fulfilled" },
];

function statusIndex(status: OrderStatus): number {
  if (status === "QUOTE_REQUESTED") return 0;
  if (status === "CONFIRMED") return 1;
  if (status === "PROCESSING" || status === "READY_FOR_PICKUP") return 2;
  if (status === "DISPATCHED") return 3;
  if (status === "DELIVERED") return 4;
  return -1;
}

function deliveryBucketBadge(status: OrderStatus) {
  if (status === "CANCELLED") {
    return {
      label: "Cancelled",
      cls: "bg-slate-200 text-slate-700",
      icon: XCircle,
    };
  }
  if (status === "DELIVERED") {
    return {
      label: "Fulfilled / Delivered",
      cls: "bg-emerald-100 text-emerald-800 border border-emerald-200",
      icon: CheckCircle2,
    };
  }
  if (
    status === "PROCESSING" ||
    status === "READY_FOR_PICKUP" ||
    status === "DISPATCHED"
  ) {
    return {
      label: status === "READY_FOR_PICKUP" ? "In Process • Ready for Pickup" : status === "DISPATCHED" ? "In Process • Dispatched" : "In Process",
      cls: "bg-blue-100 text-blue-800 border border-blue-200",
      icon: Truck,
    };
  }
  return {
    label: status === "CONFIRMED" ? "Pending Delivery • Confirmed" : "Pending Delivery",
    cls: "bg-amber-100 text-amber-800 border border-amber-200",
    icon: Clock,
  };
}

export function AccountClient({ initialData }: { initialData: AccountPayload }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toggleLike, logout, refreshAuth } = useAuthWishlist();

  const initialTab =
    searchParams.get("tab") === "wishlist"
      ? "wishlist"
      : searchParams.get("tab") === "profile"
      ? "profile"
      : searchParams.get("tab") === "security"
      ? "security"
      : "orders";

  const [data, setData] = useState<AccountPayload>(initialData);
  const [tab, setTab] = useState<"orders" | "wishlist" | "profile" | "security">(
    initialTab
  );
  const [copied, setCopied] = useState(false);

  const [profileName, setProfileName] = useState(initialData.user.name || "");
  const [profilePhone, setProfilePhone] = useState(initialData.user.phone || "");
  const [profileCity, setProfileCity] = useState(initialData.user.city || "");
  const [profileAddress, setProfileAddress] = useState(initialData.user.address || "");
  const [profileMsg, setProfileMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t === "wishlist" || t === "orders" || t === "profile" || t === "security") {
      setTab(t);
    }
  }, [searchParams]);

  const brandMap = useMemo(
    () => new Map(data.brands.map((b) => [b.slug, b.name])),
    [data.brands]
  );
  const storeMap = useMemo(
    () => new Map(STORE_LOCATIONS.map((s) => [s.id, `${s.name} (${s.city})`])),
    []
  );

  function copyCustomerCode() {
    navigator.clipboard?.writeText(data.user.customerCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleRemoveLiked(slug: string) {
    const res = await toggleLike(slug);
    if (res.ok) {
      setData((prev) => {
        const nextList = prev.wishlistProducts.filter((p) => p.slug !== slug);
        return {
          ...prev,
          wishlistProducts: nextList,
          summary: { ...prev.summary, likedCount: nextList.length },
        };
      });
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg("");
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          city: profileCity,
          address: profileAddress,
        }),
      });
      const json = await res.json();
      if (res.ok && json.user) {
        setData((prev) => ({ ...prev, user: json.user }));
        setProfileMsg("Profile & delivery address saved!");
        await refreshAuth();
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match.");
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPwErr(json.error || "Unable to update password.");
        return;
      }
      setPwMsg(json.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setData((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          hasPassword: true,
          authProvider: prev.user.googleSub ? "BOTH" : "EMAIL",
        },
      }));
    } finally {
      setSavingPw(false);
    }
  }

  async function handleSignOut() {
    await logout();
    router.push("/");
    router.refresh();
  }

  const isWelcome = searchParams.get("welcome") === "1";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {isWelcome && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-semibold text-emerald-900 flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          Welcome to Build 11! Your unique Customer ID is{" "}
          <span className="font-mono font-extrabold">{data.user.customerCode}</span>.
          You can now like products and track orders anytime.
        </div>
      )}

      {/* Profile Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
        <div className="flex items-center gap-4">
          {data.user.avatar ? (
            <img
              src={data.user.avatar}
              alt={data.user.name}
              className="h-16 w-16 rounded-2xl object-cover border-2 border-white/20"
            />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-rose-800/80 border border-rose-500/40 flex items-center justify-center text-2xl font-extrabold font-display">
              {data.user.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-extrabold">
                {data.user.name}
              </h1>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200">
                {data.user.authProvider === "BOTH"
                  ? "Google + Email"
                  : data.user.authProvider === "GOOGLE"
                  ? "Google Account"
                  : "Email Account"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">{data.user.email}</p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-mono font-bold text-amber-300">
                ID: {data.user.customerCode}
                <button
                  type="button"
                  onClick={copyCustomerCode}
                  className="hover:text-white cursor-pointer"
                  title="Copy Unique Customer ID"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </span>
              {data.user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="rounded-lg bg-rose-700 px-2.5 py-1 text-xs font-bold hover:bg-rose-600 transition"
                >
                  Open Admin Panel →
                </Link>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="self-start md:self-center inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold hover:bg-white/20 transition cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          {
            label: "Liked Products",
            value: data.summary.likedCount,
            icon: Heart,
            cls: "text-rose-700 bg-rose-50 border-rose-100",
            target: "wishlist" as const,
          },
          {
            label: "Total Orders",
            value: data.summary.totalOrders,
            icon: Package,
            cls: "text-slate-800 bg-slate-100 border-slate-200",
            target: "orders" as const,
          },
          {
            label: "Pending Delivery",
            value: data.summary.pendingDelivery,
            icon: Clock,
            cls: "text-amber-800 bg-amber-50 border-amber-200",
            target: "orders" as const,
          },
          {
            label: "In Process",
            value: data.summary.inProcess,
            icon: Truck,
            cls: "text-blue-800 bg-blue-50 border-blue-200",
            target: "orders" as const,
          },
          {
            label: "Fulfilled",
            value: data.summary.fulfilled,
            icon: CheckCircle2,
            cls: "text-emerald-800 bg-emerald-50 border-emerald-200",
            target: "orders" as const,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setTab(card.target)}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-rose-300 transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <span className={`rounded-lg border p-1.5 ${card.cls}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { key: "orders" as const, label: `My Orders & Delivery (${data.summary.totalOrders})`, icon: Package },
          { key: "wishlist" as const, label: `Liked Products (${data.summary.likedCount})`, icon: Heart },
          { key: "profile" as const, label: "Profile & Address", icon: User },
          { key: "security" as const, label: "Security & Password", icon: Shield },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                tab === t.key
                  ? "bg-rose-800 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-rose-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-4">
          {data.orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
              <Package className="h-10 w-10 text-slate-300 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                No Orders Yet
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Browse our hardware &amp; adhesive catalogue, choose your exact size/SKU, and place a COD or Online order to track live delivery status here.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-900 transition"
              >
                Explore Catalogue <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            data.orders.map((ord) => {
              const badge = deliveryBucketBadge(ord.status);
              const BadgeIcon = badge.icon;
              const currentStep = statusIndex(ord.status);

              return (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs"
                >
                  <div className="px-5 py-4 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-slate-900">
                          {ord.orderNumber}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}
                        >
                          <BadgeIcon className="h-3 w-3" />
                          {badge.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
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
                          {ord.paymentMethod} • {ord.paymentStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-3">
                        <span>
                          Placed: {new Date(ord.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {storeMap.get(ord.storeId) || ord.storeId}
                        </span>
                        {ord.expectedDeliveryDate && (
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-800">
                            <Calendar className="h-3 w-3" />
                            ETA: {ord.expectedDeliveryDate}
                          </span>
                        )}
                      </p>
                    </div>
                    <p className="font-display text-lg font-extrabold text-slate-900">
                      ₹{ord.subtotal.toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Delivery Progress Stepper */}
                  {ord.status !== "CANCELLED" && (
                    <div className="px-5 py-4 border-b border-slate-100">
                      <div className="grid grid-cols-5 gap-1 sm:gap-2">
                        {TIMELINE_STEPS.map((st, idx) => {
                          const done = currentStep >= idx;
                          return (
                            <div key={st.key} className="text-center space-y-1.5">
                              <div
                                className={`h-2 rounded-full transition ${
                                  done ? "bg-emerald-600" : "bg-slate-200"
                                }`}
                              />
                              <p
                                className={`text-[10px] sm:text-xs font-bold ${
                                  done ? "text-emerald-800" : "text-slate-400"
                                }`}
                              >
                                {st.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {ord.deliveryNote && (
                    <div className="mx-5 mt-3 rounded-xl bg-blue-50 border border-blue-100 px-3.5 py-2 text-xs text-blue-900">
                      <span className="font-bold">Delivery Update:</span> {ord.deliveryNote}
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="p-5 divide-y divide-slate-100">
                    {ord.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div>
                          <Link
                            href={`/product/${item.productSlug}`}
                            className="font-bold text-slate-900 hover:text-rose-800"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {item.brandName} • SKU: {item.sku}
                            {item.dimensions ? ` • ${item.dimensions}` : ""}
                            {item.finish ? ` • ${item.finish}` : ""}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-slate-900">
                            ₹{item.lineTotal.toLocaleString("en-IN")}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.qty} × ₹{item.unitPrice.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === "wishlist" && (
        <div>
          {data.wishlistProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
              <Heart className="h-10 w-10 text-slate-300 mx-auto" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                No Liked Products Yet
              </h2>
              <p className="text-sm text-slate-500">
                Tap the heart icon on any product to save it to your account wishlist.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-xs font-bold text-white"
              >
                Browse Products <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.wishlistProducts.map((p) => {
                const prices = p.variants
                  .map((v) => v.mrp)
                  .filter((m): m is number => typeof m === "number");
                const minP = prices.length ? Math.min(...prices) : null;
                return (
                  <div
                    key={p.slug}
                    className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col gap-3 hover:border-rose-300 transition"
                  >
                    <Link
                      href={`/product/${p.slug}`}
                      className="h-36 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-3"
                    >
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Package className="h-8 w-8 text-slate-300" />
                      )}
                    </Link>
                    <div className="flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                        {brandMap.get(p.brandSlug) || p.brandSlug}
                      </p>
                      <Link
                        href={`/product/${p.slug}`}
                        className="font-display text-sm font-bold text-slate-900 hover:text-rose-800 line-clamp-2"
                      >
                        {p.name}
                      </Link>
                      <p className="mt-1 text-xs font-bold text-slate-700">
                        {minP !== null
                          ? `From ₹${minP.toLocaleString("en-IN")}`
                          : "Price On Request"}{" "}
                        • {p.variants.length} sizes
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <Link
                        href={`/product/${p.slug}`}
                        className="flex-1 text-center rounded-xl bg-rose-800 px-3 py-2 text-xs font-bold text-white hover:bg-rose-900"
                      >
                        View &amp; Order
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveLiked(p.slug)}
                        className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-300 hover:text-rose-700 cursor-pointer"
                        title="Remove from liked products"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 max-w-2xl"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Profile &amp; Default Delivery Address
            </h2>
            <p className="text-xs text-slate-500">
              Your saved details automatically pre-fill when placing orders.
            </p>
          </div>
          {profileMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              {profileMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="+91 98250 00000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                City
              </label>
              <input
                type="text"
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                placeholder="Rajkot / Ahmedabad"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Unique Customer ID
              </label>
              <input
                type="text"
                disabled
                value={data.user.customerCode}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-mono font-bold text-slate-600"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full Delivery Address
            </label>
            <textarea
              rows={3}
              value={profileAddress}
              onChange={(e) => setProfileAddress(e.target.value)}
              placeholder="House/Plot No, Street, Landmark, Pincode"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-900 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}

      {/* Security Tab */}
      {tab === "security" && (
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 max-w-xl"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {data.user.hasPassword ? "Change Password" : "Set Account Password"}
            </h2>
            <p className="text-xs text-slate-500">
              {data.user.hasPassword
                ? "Update your login password anytime. Forgot it? Use OTP reset on the login page."
                : "Your account currently uses Google Sign-In. You can also set a password to sign in with email & password."}
            </p>
          </div>
          {pwErr && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4" /> {pwErr}
            </div>
          )}
          {pwMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> {pwMsg}
            </div>
          )}
          {data.user.hasPassword && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              New Password
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 chars, letters & numbers"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Shield className="h-4 w-4" />
            {savingPw ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </div>
  );
}
