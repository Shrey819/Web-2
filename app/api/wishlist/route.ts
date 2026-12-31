import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/admin-auth";
import { getUserWishlistSlugs, toggleWishlistItem } from "@/lib/admin-store";

export async function GET() {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ slugs: [] });
  }
  const slugs = await getUserWishlistSlugs(session.id);
  return NextResponse.json({ slugs });
}

export async function POST(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to save liked products." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const productSlug = String(body?.productSlug || "").trim();
    if (!productSlug) {
      return NextResponse.json(
        { error: "Missing productSlug." },
        { status: 400 }
      );
    }

    const result = await toggleWishlistItem(session.id, productSlug);
    return NextResponse.json({
      success: true,
      liked: result.liked,
      slugs: result.slugs,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to update wishlist." },
      { status: 500 }
    );
  }
}
