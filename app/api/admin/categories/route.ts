import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  deleteCategoryBySlug,
  getStoreDb,
  slugify,
  upsertCategory,
} from "@/lib/admin-store";
import type { CategoryRecord } from "@/types/admin";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getStoreDb();
  return NextResponse.json({ categories: db.categories });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }
    const slug = slugify(body.slug || name);
    const category: CategoryRecord = {
      slug,
      name,
      shortName: String(body.shortName || name).trim(),
      description: String(body.description || "").trim(),
      iconName: String(body.iconName || "Layers").trim(),
      accentColor: String(body.accentColor || "#9f1239").trim(),
      subCategories: Array.isArray(body.subCategories)
        ? body.subCategories.map((s: string) => String(s).trim()).filter(Boolean)
        : [],
      brandSlugs: Array.isArray(body.brandSlugs)
        ? body.brandSlugs.map((s: string) => String(s).trim()).filter(Boolean)
        : [],
    };

    const db = await upsertCategory(category, body.originalSlug);
    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/brands");
    return NextResponse.json({
      success: true,
      category,
      categories: db.categories,
    });
  } catch {
    return NextResponse.json({ error: "Failed to save category" }, { status: 500 });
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
  const db = await deleteCategoryBySlug(slug);
  revalidatePath("/", "layout");
  revalidatePath("/products");
  return NextResponse.json({ success: true, categories: db.categories });
}
