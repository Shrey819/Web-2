import { NextResponse } from "next/server";
import { ensureSchemaAndSeed } from "@/lib/admin-store";
import { getSql } from "@/lib/db";

export async function GET() {
  try {
    await ensureSchemaAndSeed();
    const sql = getSql();
    const [p, c, b, o] = await Promise.all([
      sql`SELECT COUNT(*)::int AS cnt FROM b11_products`,
      sql`SELECT COUNT(*)::int AS cnt FROM b11_categories`,
      sql`SELECT COUNT(*)::int AS cnt FROM b11_brands`,
      sql`SELECT COUNT(*)::int AS cnt FROM b11_orders`,
    ]);

    return NextResponse.json({
      ok: true,
      database: "neon-postgres",
      branch: process.env.NEON_BRANCH || "production",
      counts: {
        products: p[0]?.cnt ?? 0,
        categories: c[0]?.cnt ?? 0,
        brands: b[0]?.cnt ?? 0,
        orders: o[0]?.cnt ?? 0,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "DB error" },
      { status: 500 }
    );
  }
}
