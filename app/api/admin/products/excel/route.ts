import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { readSheet } from "read-excel-file/node";
import writeXlsxFile, { type Row, type Cell } from "write-excel-file/node";
import { getAdminSession } from "@/lib/admin-auth";
import { getStoreDb, slugify, upsertProduct } from "@/lib/admin-store";
import type { ProductRecord } from "@/types/admin";
import type { ProductVariant } from "@/types/catalog";

const HEADERS = [
  "Product Name",
  "Product Slug",
  "Brand Slug",
  "Category Slug",
  "Sub Category",
  "Short Description",
  "Highlights (| separated)",
  "W.E.F. Date",
  "Catalogue Page",
  "Featured (YES/NO)",
  "Image URL",
  "Variant Code",
  "Variant SKU",
  "Variant Group",
  "Dimensions",
  "Finish",
  "Packing",
  "Capacity",
  "MRP (INR)",
  "DLR Rate (INR)",
] as const;

function toCell(v: string | number | null | undefined): Cell {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "number" && Number.isFinite(v)) {
    return { value: v, type: Number };
  }
  return { value: String(v), type: String };
}

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode") || "export";
  const brandFilter = searchParams.get("brand") || "";
  const categoryFilter = searchParams.get("category") || "";

  const db = await getStoreDb();

  const headerRow: Row = HEADERS.map((h) => ({
    value: h,
    type: String,
    fontWeight: "bold" as const,
  }));

  const rows: Row[] = [headerRow];

  if (mode === "template") {
    rows.push([
      toCell("Fevicol SH Demo"),
      toCell("fevicol-sh-demo"),
      toCell("pidilite"),
      toCell("adhesives-sealants"),
      toCell("Wood Adhesives"),
      toCell("Synthetic resin wood adhesive for furniture & joinery."),
      toCell("High bond strength | Waterproof | Easy spread"),
      toCell("2026-01-01"),
      toCell("P-02"),
      toCell("YES"),
      toCell("/catalogue-assets/adhesive_p02_x72.png"),
      toCell("FSH-1KG"),
      toCell("PID-FSH-1KG"),
      toCell("Standard"),
      toCell("1 Kg"),
      toCell("White"),
      toCell("12 Pcs/Box"),
      toCell("1 Kg"),
      toCell(340),
      toCell(285),
    ]);
    rows.push([
      toCell("Fevicol SH Demo"),
      toCell("fevicol-sh-demo"),
      toCell("pidilite"),
      toCell("adhesives-sealants"),
      toCell("Wood Adhesives"),
      toCell("Synthetic resin wood adhesive for furniture & joinery."),
      toCell("High bond strength | Waterproof | Easy spread"),
      toCell("2026-01-01"),
      toCell("P-02"),
      toCell("YES"),
      toCell("/catalogue-assets/adhesive_p02_x72.png"),
      toCell("FSH-5KG"),
      toCell("PID-FSH-5KG"),
      toCell("Standard"),
      toCell("5 Kg"),
      toCell("White"),
      toCell("4 Pcs/Box"),
      toCell("5 Kg"),
      toCell(1580),
      toCell(1320),
    ]);
  } else {
    const filtered = db.products.filter((p) => {
      if (brandFilter && p.brandSlug !== brandFilter) return false;
      if (categoryFilter && p.categorySlug !== categoryFilter) return false;
      return true;
    });

    for (const p of filtered) {
      for (const v of p.variants) {
        rows.push([
          toCell(p.name),
          toCell(p.slug),
          toCell(p.brandSlug),
          toCell(p.categorySlug),
          toCell(p.subCategory),
          toCell(p.shortDescription),
          toCell(p.highlights.join(" | ")),
          toCell(p.wefDate),
          toCell(p.cataloguePage),
          toCell(p.featured ? "YES" : "NO"),
          toCell(p.imageUrl || ""),
          toCell(v.code || ""),
          toCell(v.sku),
          toCell(v.group || ""),
          toCell(v.dimensions || ""),
          toCell(v.finish || ""),
          toCell(v.packing || ""),
          toCell(v.capacity || ""),
          toCell(v.mrp ?? ""),
          toCell(v.dlrRate ?? ""),
        ]);
      }
    }
  }

  const output = await writeXlsxFile(rows, {
    sheet: "Build11_Products",
  });
  const buffer = await output.toBuffer();

  const filename =
    mode === "template"
      ? "build11-product-template.xlsx"
      : `build11-products-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

function cellStr(val: unknown): string {
  if (val === null || val === undefined) return "";
  return String(val).trim();
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const dryRun = formData.get("dryRun") === "true";

    if (!file) {
      return NextResponse.json(
        { error: "Please upload an .xlsx file." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const sheetRows = await readSheet(Buffer.from(arrayBuffer));

    if (sheetRows.length < 2) {
      return NextResponse.json(
        { error: "Spreadsheet is empty or missing data rows." },
        { status: 400 }
      );
    }

    const headerMap = new Map<string, number>();
    sheetRows[0].forEach((h, idx) => {
      headerMap.set(cellStr(h).toLowerCase(), idx);
    });

    const col = (row: unknown[], name: string) => {
      const idx = headerMap.get(name.toLowerCase());
      return idx !== undefined ? cellStr(row[idx]) : "";
    };

    const db = await getStoreDb();
    const validBrands = new Set(db.brands.map((b) => b.slug));
    const validCategories = new Set(db.categories.map((c) => c.slug));

    const grouped = new Map<string, ProductRecord>();
    const warnings: string[] = [];

    for (let r = 1; r < sheetRows.length; r++) {
      const row = sheetRows[r];
      const name = col(row, "Product Name");
      if (!name) continue;

      const slug = slugify(col(row, "Product Slug") || name);
      const brandSlug = slugify(col(row, "Brand Slug") || "pidilite");
      const categorySlug = slugify(
        col(row, "Category Slug") || "adhesives-sealants"
      );

      if (!validBrands.has(brandSlug)) {
        warnings.push(`Row ${r + 1}: Unknown brand "${brandSlug}" (kept as-is).`);
      }
      if (!validCategories.has(categorySlug)) {
        warnings.push(
          `Row ${r + 1}: Unknown category "${categorySlug}" (kept as-is).`
        );
      }

      const mrpRaw = col(row, "MRP (INR)");
      const dlrRaw = col(row, "DLR Rate (INR)");
      const sku =
        col(row, "Variant SKU") || `${slug.toUpperCase()}-R${r}`;

      const variant: ProductVariant = {
        code: col(row, "Variant Code") || undefined,
        sku,
        group: col(row, "Variant Group") || undefined,
        dimensions: col(row, "Dimensions") || undefined,
        finish: col(row, "Finish") || undefined,
        packing: col(row, "Packing") || undefined,
        capacity: col(row, "Capacity") || undefined,
        mrp: mrpRaw === "" || isNaN(Number(mrpRaw)) ? null : Number(mrpRaw),
        dlrRate:
          dlrRaw === "" || isNaN(Number(dlrRaw)) ? undefined : Number(dlrRaw),
      };

      const existing = grouped.get(slug);
      if (existing) {
        existing.variants.push(variant);
      } else {
        const highlightsRaw = col(row, "Highlights (| separated)");
        grouped.set(slug, {
          id: slug,
          slug,
          name,
          brandSlug,
          categorySlug,
          subCategory: col(row, "Sub Category") || "General",
          shortDescription: col(row, "Short Description"),
          highlights: highlightsRaw
            ? highlightsRaw
                .split("|")
                .map((h) => h.trim())
                .filter(Boolean)
            : [],
          wefDate: col(row, "W.E.F. Date") || "2026-01-01",
          cataloguePage: col(row, "Catalogue Page") || "Excel",
          featured: col(row, "Featured (YES/NO)").toUpperCase() === "YES",
          imageUrl: col(row, "Image URL") || undefined,
          variants: [variant],
          updatedAt: new Date().toISOString(),
        });
      }
    }

    const parsedProducts = Array.from(grouped.values());
    const totalVariants = parsedProducts.reduce(
      (sum, p) => sum + p.variants.length,
      0
    );

    if (dryRun) {
      return NextResponse.json({
        success: true,
        dryRun: true,
        productCount: parsedProducts.length,
        variantCount: totalVariants,
        warnings: warnings.slice(0, 20),
        preview: parsedProducts.slice(0, 15).map((p) => ({
          name: p.name,
          slug: p.slug,
          brandSlug: p.brandSlug,
          categorySlug: p.categorySlug,
          variants: p.variants.length,
        })),
      });
    }

    const existingSlugs = new Set(db.products.map((p) => p.slug));
    let created = 0;
    let updated = 0;
    for (const incoming of parsedProducts) {
      if (existingSlugs.has(incoming.slug)) {
        updated++;
      } else {
        created++;
      }
      await upsertProduct(incoming);
    }

    revalidatePath("/", "layout");
    revalidatePath("/products");
    revalidatePath("/brands");

    return NextResponse.json({
      success: true,
      dryRun: false,
      created,
      updated,
      variantCount: totalVariants,
      warnings: warnings.slice(0, 20),
    });
  } catch (err) {
    console.error("Excel import error:", err);
    return NextResponse.json(
      { error: "Failed to parse .xlsx file. Please use the sample template." },
      { status: 400 }
    );
  }
}
