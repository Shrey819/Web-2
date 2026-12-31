import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import {
  deleteProductBySlug,
  getStoreDb,
  slugify,
  upsertProduct,
} from "@/lib/admin-store";
import type { ProductRecord } from "@/types/admin";
import type { ProductVariant } from "@/types/catalog";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getStoreDb();
  return NextResponse.json({ products: db.products });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 }
      );
    }

    const slug = slugify(body.slug || name);
    const variants: ProductVariant[] = Array.isArray(body.variants)
      ? body.variants
          .filter((v: ProductVariant) => v && (v.sku || v.dimensions || v.mrp !== null))
          .map((v: ProductVariant, i: number) => ({
            code: v.code ? String(v.code).trim() : undefined,
            sku: String(v.sku || `${slug.toUpperCase()}-${i + 1}`).trim(),
            group: v.group ? String(v.group).trim() : undefined,
            dimensions: v.dimensions ? String(v.dimensions).trim() : undefined,
            finish: v.finish ? String(v.finish).trim() : undefined,
            packing: v.packing ? String(v.packing).trim() : undefined,
            capacity: v.capacity ? String(v.capacity).trim() : undefined,
            mrp:
              v.mrp === null || v.mrp === undefined || String(v.mrp) === ""
                ? null
                : Number(v.mrp),
            mrpNote: v.mrpNote ? String(v.mrpNote).trim() : undefined,
            dlrRate:
              v.dlrRate === undefined || String(v.dlrRate) === ""
                ? undefined
                : Number(v.dlrRate),
          }))
      : [];

    if (variants.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one size / SKU variant." },
        { status: 400 }
      );
    }

    const imagesList: string[] = Array.isArray(body.images)
      ? body.images.map((u: unknown) => String(u).trim()).filter(Boolean)
      : [];
    const primaryImage = body.imageUrl
      ? String(body.imageUrl).trim()
      : imagesList[0];

    const product: ProductRecord = {
      id: String(body.id || slug),
      slug,
      name,
      brandSlug: String(body.brandSlug || "pidilite"),
      categorySlug: String(body.categorySlug || "adhesives-sealants"),
      subCategory: String(body.subCategory || "General"),
      wefDate: String(body.wefDate || "2026-01-01"),
      cataloguePage: String(body.cataloguePage || "Admin"),
      shortDescription: String(body.shortDescription || "").trim(),
      highlights: Array.isArray(body.highlights)
        ? body.highlights.map((h: string) => String(h).trim()).filter(Boolean)
        : [],
      variants,
      featured: Boolean(body.featured),
      imageUrl: primaryImage,
      images: imagesList.length > 0 ? imagesList : primaryImage ? [primaryImage] : [],
    };

    const db = await upsertProduct(product, body.originalSlug);
    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/brands");
    revalidatePath(`/product/${product.slug}`);
    if (body.originalSlug && body.originalSlug !== product.slug) {
      revalidatePath(`/product/${body.originalSlug}`);
    }
    return NextResponse.json({
      success: true,
      product,
      productsCount: db.products.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save product." },
      { status: 500 }
    );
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
  const db = await deleteProductBySlug(slug);
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/brands");
  revalidatePath(`/product/${slug}`);
  return NextResponse.json({ success: true, products: db.products });
}
