import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/admin-auth";
import {
  getOrdersForUser,
  getStoreDb,
  getUserById,
  getUserWishlistSlugs,
  updateUserProfile,
} from "@/lib/admin-store";

export async function GET() {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [user, orders, wishlistSlugs, db] = await Promise.all([
    getUserById(session.id),
    getOrdersForUser(session.id, session.email),
    getUserWishlistSlugs(session.id),
    getStoreDb(),
  ]);

  if (!user) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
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

  return NextResponse.json({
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
  });
}

export async function PATCH(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await updateUserProfile(session.id, {
      name: body.name,
      phone: body.phone,
      city: body.city,
      address: body.address,
    });
    if (!updated) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, user: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
