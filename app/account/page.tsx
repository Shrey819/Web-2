import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/admin-auth";
import {
  getOrdersForUser,
  getStoreDb,
  getUserById,
  getUserWishlistSlugs,
} from "@/lib/admin-store";
import { AccountClient } from "@/components/account/AccountClient";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getUserSession();
  if (!session) {
    redirect("/login?next=/account");
  }

  const [user, orders, wishlistSlugs, db] = await Promise.all([
    getUserById(session.id),
    getOrdersForUser(session.id, session.email),
    getUserWishlistSlugs(session.id),
    getStoreDb(),
  ]);

  if (!user) {
    redirect("/login?next=/account");
  }

  const slugSet = new Set(wishlistSlugs);
  const wishlistProducts = db.products.filter((p) => slugSet.has(p.slug));

  const pendingDelivery = orders.filter(
    (o) => o.status === "QUOTE_REQUESTED" || o.status === "CONFIRMED"
  ).length;
  const inProcess = orders.filter(
    (o) =>
      o.status === "PROCESSING" ||
      o.status === "READY_FOR_PICKUP" ||
      o.status === "DISPATCHED"
  ).length;
  const fulfilled = orders.filter((o) => o.status === "DELIVERED").length;

  return (
    <Suspense fallback={null}>
      <AccountClient
        initialData={{
          user,
          orders,
          wishlistProducts,
          brands: db.brands,
          summary: {
            totalOrders: orders.length,
            pendingDelivery,
            inProcess,
            fulfilled,
            likedCount: wishlistProducts.length,
          },
        }}
      />
    </Suspense>
  );
}
