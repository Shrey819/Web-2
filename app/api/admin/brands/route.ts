import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  deleteBrandBySlug,
  getStoreDb,
  slugify,
  upsertBrand,
} from "@/lib/admin-store";
import type { Brand } from "@/types/catalog";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getStoreDb();
  return NextResponse.json({ brands: db.brands });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Brand name is required" }, { status: 400 });
    }
    const slug = slugify(body.slug || name);
    const brand: Brand = {
      slug,
      name,
      tagline: String(body.tagline || "").trim(),
      specialty: String(body.specialty || "").trim(),
      badgeColor: String(body.badgeColor || "#9f1239").trim(),
      featured: Boolean(body.featured),
      isPartnerShowcaseOnly: Boolean(body.isPartnerShowcaseOnly),
    };

    const db = await upsertBrand(brand, body.originalSlug);
    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/brands");
    return NextResponse.json({ success: true, brand, brands: db.brands });
  } catch {
    return NextResponse.json({ error: "Failed to save brand" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }
  const db = await deleteBrandBySlug(slug);
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/brands");
  return NextResponse.json({ success: true, brands: db.brands });
}
