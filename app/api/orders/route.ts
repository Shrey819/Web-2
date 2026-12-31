import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/admin-auth";
import { createOrder, getUserById } from "@/lib/admin-store";
import type { OrderItem, OrderPaymentMethod } from "@/types/admin";

export async function POST(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to place an order." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const user = await getUserById(session.id);

    const customerName = String(body?.customerName || user?.name || session.name).trim();
    const customerPhone = String(body?.customerPhone || user?.phone || "").trim();
    const city = String(body?.city || user?.city || "").trim();
    const address = String(body?.address || user?.address || "").trim();
    const storeId = String(body?.storeId || "matel-hardware-rajkot").trim();
    const paymentMethod: OrderPaymentMethod =
      body?.paymentMethod === "ONLINE" ? "ONLINE" : "COD";
    const paymentRef = body?.paymentRef ? String(body.paymentRef).trim() : undefined;
    const notes = body?.notes ? String(body.notes).trim() : undefined;

    const rawItems = Array.isArray(body?.items) ? body.items : [];
    const items: OrderItem[] = rawItems
      .map((item: Record<string, unknown>) => {
        const qty = Math.max(1, Number(item.qty || 1));
        const unitPrice = Math.max(0, Number(item.unitPrice || 0));
        return {
          sku: String(item.sku || ""),
          code: item.code ? String(item.code) : undefined,
          productSlug: String(item.productSlug || ""),
          productName: String(item.productName || ""),
          brandName: String(item.brandName || ""),
          dimensions: item.dimensions ? String(item.dimensions) : undefined,
          finish: item.finish ? String(item.finish) : undefined,
          packing: item.packing ? String(item.packing) : undefined,
          qty,
          unitPrice,
          lineTotal: qty * unitPrice,
        };
      })
      .filter((i: OrderItem) => i.productSlug && i.productName);

    if (!customerPhone || !city || !address) {
      return NextResponse.json(
        { error: "Please provide phone number, city, and delivery address." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Order must include at least one item." },
        { status: 400 }
      );
    }

    const order = await createOrder({
      userId: session.id,
      customerCode: user?.customerCode || session.customerCode,
      customerName,
      customerPhone,
      customerEmail: session.email,
      city,
      address,
      storeId,
      paymentMethod,
      paymentStatus: "PENDING",
      paymentRef,
      status: paymentMethod === "ONLINE" && paymentRef ? "CONFIRMED" : "QUOTE_REQUESTED",
      items,
      notes,
    });

    return NextResponse.json({ success: true, order });
  } catch (err) {
    console.error("Create customer order error:", err);
    return NextResponse.json(
      { error: "Unable to place order right now." },
      { status: 500 }
    );
  }
}
