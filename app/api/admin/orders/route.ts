import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createOrder, getStoreDb, updateOrderById } from "@/lib/admin-store";
import type { OrderItem, OrderPaymentMethod, OrderPaymentStatus, OrderStatus } from "@/types/admin";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getStoreDb();
  return NextResponse.json({ orders: db.orders });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const customerName = String(body.customerName || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();
    const city = String(body.city || "Rajkot").trim();
    const address = String(body.address || "Store Pickup").trim();
    const storeId = String(body.storeId || "matel-hardware-rajkot").trim();
    const paymentMethod: OrderPaymentMethod =
      body.paymentMethod === "ONLINE" ? "ONLINE" : "COD";
    const paymentStatus: OrderPaymentStatus =
      body.paymentStatus || (paymentMethod === "ONLINE" ? "PAID" : "PENDING");
    const status: OrderStatus = body.status || "CONFIRMED";

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { error: "Customer name and phone are required." },
        { status: 400 }
      );
    }

    const qty = Math.max(1, Number(body.qty || 1));
    const unitPrice = Math.max(0, Number(body.unitPrice || 0));
    const items: OrderItem[] = Array.isArray(body.items) && body.items.length > 0
      ? body.items
      : [
          {
            sku: String(body.sku || "CUSTOM"),
            productSlug: String(body.productSlug || "custom"),
            productName: String(body.productName || "Hardware Order Item"),
            brandName: String(body.brandName || "Build 11"),
            qty,
            unitPrice,
            lineTotal: qty * unitPrice,
          },
        ];

    const order = await createOrder({
      customerName,
      customerPhone,
      customerEmail: body.customerEmail ? String(body.customerEmail).trim() : undefined,
      city,
      address,
      storeId,
      paymentMethod,
      paymentStatus,
      paymentRef: body.paymentRef ? String(body.paymentRef).trim() : undefined,
      status,
      expectedDeliveryDate: body.expectedDeliveryDate
        ? String(body.expectedDeliveryDate).trim()
        : undefined,
      deliveryNote: body.deliveryNote ? String(body.deliveryNote).trim() : undefined,
      items,
      notes: body.notes ? String(body.notes).trim() : undefined,
    });

    const db = await getStoreDb();
    return NextResponse.json({ success: true, order, orders: db.orders });
  } catch (err) {
    console.error("Admin create order error:", err);
    return NextResponse.json(
      { error: "Failed to create order." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Missing order id" }, { status: 400 });
    }

    const db = await updateOrderById(id, {
      status: body.status,
      paymentMethod: body.paymentMethod,
      paymentStatus: body.paymentStatus,
      paymentRef: body.paymentRef,
      storeId: body.storeId,
      notes: body.notes,
      expectedDeliveryDate: body.expectedDeliveryDate,
      deliveryNote: body.deliveryNote,
      userId: body.userId,
      customerCode: body.customerCode,
    });

    return NextResponse.json({ success: true, orders: db.orders });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
