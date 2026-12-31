import { NextResponse } from "next/server";
import { getCatalogData } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { categories, brands } = await getCatalogData();
  return NextResponse.json({ categories, brands });
}
