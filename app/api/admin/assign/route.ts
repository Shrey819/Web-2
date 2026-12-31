import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin-auth";
import { assignProductsToBrandOrCategory } from "@/lib/admin-store";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const productSlugs = Array.isArray(body.productSlugs)
      ? body.productSlugs.map((s: unknown) => String(s))
      : [];

    if (productSlugs.length === 0) {
      return NextResponse.json(
        { error: "Select at least one product." },
        { status: 400 }
      );
    }

    const db = await assignProductsToBrandOrCategory({
      productSlugs,
      brandSlug: body.brandSlug || undefined,
      categorySlug: body.categorySlug || undefined,
      subCategory: body.subCategory || undefined,
    });

    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/brands");
    return NextResponse.json({
      success: true,
      products: db.products,
      categories: db.categories,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to assign products." },
      { status: 500 }
    );
  }
}
