import crypto from "crypto";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import { BRANDS } from "@/data/brands";
import { PRODUCT_IMAGES } from "@/data/media-map";
import { getDirectSql, getSql } from "@/lib/db";
import { generateCustomerCode } from "@/lib/password";
import type { Brand } from "@/types/catalog";
import type {
  AuthProviderType,
  CategoryRecord,
  OrderRecord,
  ProductRecord,
  StoreDatabase,
  UserRecord,
} from "@/types/admin";

let initPromise: Promise<void> | null = null;

function buildInitialSeed(): StoreDatabase {
  const products: ProductRecord[] = PRODUCTS.map((p) => ({
    ...p,
    imageUrl: PRODUCT_IMAGES[p.slug] || undefined,
    updatedAt: new Date().toISOString(),
  }));

  const categories: CategoryRecord[] = CATEGORIES.map((cat) => {
    const brandSet = new Set<string>();
    for (const p of products) {
      if (p.categorySlug === cat.slug) {
        brandSet.add(p.brandSlug);
      }
    }
    return {
      ...cat,
      brandSlugs: Array.from(brandSet),
    };
  });

  const now = Date.now();
  const sampleOrders: OrderRecord[] = [
    {
      id: "ord-1001",
      orderNumber: "B11-2026-1001",
      customerName: "Ramesh Patel",
      customerPhone: "+91 98250 11223",
      customerEmail: "ramesh.interiors@example.com",
      city: "Rajkot",
      address: "Plot 14, Kalawad Road, Near Crystal Mall, Rajkot",
      storeId: "matel-hardware-rajkot",
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      status: "CONFIRMED",
      items: [
        {
          sku: "PID-FSH-50KG",
          productSlug: "fevicol-sh",
          productName: "Fevicol SH",
          brandName: "Pidilite",
          dimensions: "50 Kg Drum",
          packing: "1 Drum",
          qty: 2,
          unitPrice: 12450,
          lineTotal: 24900,
        },
      ],
      subtotal: 24900,
      notes: "Deliver before 5 PM to site carpenter.",
      createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 3).toISOString(),
    },
    {
      id: "ord-1002",
      orderNumber: "B11-2026-1002",
      customerName: "Kiran Shah",
      customerPhone: "+91 98981 44556",
      customerEmail: "kiran.arch@example.com",
      city: "Ahmedabad",
      address: "302, Titanium City Centre, Prahlad Nagar, Ahmedabad",
      storeId: "matel-hardware-ahmedabad",
      paymentMethod: "ONLINE",
      paymentStatus: "PAID",
      paymentRef: "UPI/436589120411",
      status: "PROCESSING",
      items: [
        {
          sku: "MG-SLIDE-20",
          productSlug: "mg-m-tek-drawer-slide",
          productName: "MG M-Tek Drawer Slide",
          brandName: "MG",
          dimensions: '20" (500mm)',
          finish: "Zinc / Black",
          packing: "10 Sets/Box",
          qty: 5,
          unitPrice: 740,
          lineTotal: 3700,
        },
      ],
      subtotal: 3700,
      notes: "Paid via UPI, customer will pick up from Ahmedabad branch.",
      createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
    },
    {
      id: "ord-1003",
      orderNumber: "B11-2026-1003",
      customerName: "Dharmesh Jadeja",
      customerPhone: "+91 97240 88990",
      city: "Rajkot",
      address: "80 Feet Road, Gondal Chowkdi, Rajkot",
      storeId: "iq-hardware-rajkot",
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      status: "QUOTE_REQUESTED",
      items: [
        {
          sku: "EUR-LOCK-SR01",
          productSlug: "europa-smart-ring",
          productName: "Europa Smart Ring Lock",
          brandName: "Europa",
          finish: "Satin Steel",
          packing: "1 Pc",
          qty: 4,
          unitPrice: 2850,
          lineTotal: 11400,
        },
      ],
      subtotal: 11400,
      notes: "Needs bulk quote confirmation on WhatsApp.",
      createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: "ord-1004",
      orderNumber: "B11-2026-1004",
      customerName: "Neha Desai",
      customerPhone: "+91 99090 33112",
      city: "Ahmedabad",
      address: "Bopal Cross Road, South Bopal, Ahmedabad",
      storeId: "matel-hardware-ahmedabad",
      paymentMethod: "ONLINE",
      paymentStatus: "PAID",
      paymentRef: "NEFT/HDFC9928174",
      status: "DELIVERED",
      items: [
        {
          sku: "HET-SENSYS-8645I",
          productSlug: "hettich-sensys-hinge",
          productName: "Hettich Sensys Soft-Close Hinge",
          brandName: "Hettich",
          finish: "Nickel Plated",
          packing: "2 Pcs/Set",
          qty: 20,
          unitPrice: 520,
          lineTotal: 10400,
        },
      ],
      subtotal: 10400,
      notes: "Delivered and signed.",
      createdAt: new Date(now - 1000 * 60 * 60 * 96).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
    },
  ];

  return {
    products,
    categories,
    brands: [...BRANDS],
    orders: sampleOrders,
    updatedAt: new Date().toISOString(),
  };
}

export async function ensureSchemaAndSeed(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const direct = getDirectSql();

    await direct`
      CREATE TABLE IF NOT EXISTS b11_brands (
        slug TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        tagline TEXT NOT NULL DEFAULT '',
        specialty TEXT NOT NULL DEFAULT '',
        badge_color TEXT NOT NULL DEFAULT '#9f1239',
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        is_partner_showcase_only BOOLEAN NOT NULL DEFAULT FALSE
      )
    `;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_categories (
        slug TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        short_name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        icon_name TEXT NOT NULL DEFAULT 'Layers',
        accent_color TEXT NOT NULL DEFAULT '#9f1239',
        sub_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
        brand_slugs JSONB NOT NULL DEFAULT '[]'::jsonb
      )
    `;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_products (
        slug TEXT PRIMARY KEY,
        id TEXT NOT NULL,
        name TEXT NOT NULL,
        brand_slug TEXT NOT NULL,
        category_slug TEXT NOT NULL,
        sub_category TEXT NOT NULL DEFAULT 'General',
        wef_date TEXT NOT NULL DEFAULT '2026-01-01',
        catalogue_page TEXT NOT NULL DEFAULT '',
        short_description TEXT NOT NULL DEFAULT '',
        highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
        variants JSONB NOT NULL DEFAULT '[]'::jsonb,
        featured BOOLEAN NOT NULL DEFAULT FALSE,
        image_url TEXT,
        images JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await direct`
      ALTER TABLE b11_products
      ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb
    `;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_users (
        id TEXT PRIMARY KEY,
        customer_code TEXT UNIQUE,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        phone TEXT,
        city TEXT,
        address TEXT,
        avatar TEXT,
        google_sub TEXT,
        password_hash TEXT,
        auth_provider TEXT NOT NULL DEFAULT 'GOOGLE',
        role TEXT NOT NULL DEFAULT 'CUSTOMER',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await direct`ALTER TABLE b11_users ADD COLUMN IF NOT EXISTS customer_code TEXT`;
    await direct`ALTER TABLE b11_users ADD COLUMN IF NOT EXISTS phone TEXT`;
    await direct`ALTER TABLE b11_users ADD COLUMN IF NOT EXISTS city TEXT`;
    await direct`ALTER TABLE b11_users ADD COLUMN IF NOT EXISTS address TEXT`;
    await direct`ALTER TABLE b11_users ADD COLUMN IF NOT EXISTS password_hash TEXT`;
    await direct`ALTER TABLE b11_users ADD COLUMN IF NOT EXISTS auth_provider TEXT NOT NULL DEFAULT 'GOOGLE'`;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_wishlist (
        user_id TEXT NOT NULL,
        product_slug TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, product_slug)
      )
    `;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_password_resets (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        email TEXT NOT NULL,
        otp_hash TEXT NOT NULL,
        token_hash TEXT,
        attempts INTEGER NOT NULL DEFAULT 0,
        expires_at TIMESTAMPTZ NOT NULL,
        verified_at TIMESTAMPTZ,
        used_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_media (
        filename TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        data_base64 TEXT NOT NULL,
        size_bytes INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await direct`
      CREATE TABLE IF NOT EXISTS b11_orders (
        id TEXT PRIMARY KEY,
        order_number TEXT NOT NULL UNIQUE,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_email TEXT,
        city TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        store_id TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        payment_status TEXT NOT NULL,
        payment_ref TEXT,
        status TEXT NOT NULL,
        items JSONB NOT NULL DEFAULT '[]'::jsonb,
        subtotal NUMERIC NOT NULL DEFAULT 0,
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await direct`ALTER TABLE b11_orders ADD COLUMN IF NOT EXISTS user_id TEXT`;
    await direct`ALTER TABLE b11_orders ADD COLUMN IF NOT EXISTS customer_code TEXT`;
    await direct`ALTER TABLE b11_orders ADD COLUMN IF NOT EXISTS expected_delivery_date TEXT`;
    await direct`ALTER TABLE b11_orders ADD COLUMN IF NOT EXISTS delivery_note TEXT`;
    await direct`ALTER TABLE b11_orders ADD COLUMN IF NOT EXISTS fulfilled_at TIMESTAMPTZ`;

    const existing = await direct`SELECT COUNT(*)::int AS cnt FROM b11_products`;
    const count = Number(existing[0]?.cnt ?? 0);
    if (count === 0) {
      const seed = buildInitialSeed();

      for (const b of seed.brands) {
        await direct`
          INSERT INTO b11_brands (slug, name, tagline, specialty, badge_color, featured, is_partner_showcase_only)
          VALUES (${b.slug}, ${b.name}, ${b.tagline}, ${b.specialty}, ${b.badgeColor}, ${b.featured}, ${Boolean(b.isPartnerShowcaseOnly)})
          ON CONFLICT (slug) DO NOTHING
        `;
      }

      for (const c of seed.categories) {
        await direct`
          INSERT INTO b11_categories (slug, name, short_name, description, icon_name, accent_color, sub_categories, brand_slugs)
          VALUES (${c.slug}, ${c.name}, ${c.shortName}, ${c.description}, ${c.iconName}, ${c.accentColor}, ${JSON.stringify(c.subCategories)}::jsonb, ${JSON.stringify(c.brandSlugs)}::jsonb)
          ON CONFLICT (slug) DO NOTHING
        `;
      }

      for (const p of seed.products) {
        await direct`
          INSERT INTO b11_products (slug, id, name, brand_slug, category_slug, sub_category, wef_date, catalogue_page, short_description, highlights, variants, featured, image_url, updated_at)
          VALUES (${p.slug}, ${p.id}, ${p.name}, ${p.brandSlug}, ${p.categorySlug}, ${p.subCategory}, ${p.wefDate}, ${p.cataloguePage}, ${p.shortDescription}, ${JSON.stringify(p.highlights)}::jsonb, ${JSON.stringify(p.variants)}::jsonb, ${Boolean(p.featured)}, ${p.imageUrl ?? null}, ${p.updatedAt ?? new Date().toISOString()})
          ON CONFLICT (slug) DO NOTHING
        `;
      }

      for (const o of seed.orders) {
        await direct`
          INSERT INTO b11_orders (id, order_number, customer_name, customer_phone, customer_email, city, address, store_id, payment_method, payment_status, payment_ref, status, items, subtotal, notes, created_at, updated_at)
          VALUES (${o.id}, ${o.orderNumber}, ${o.customerName}, ${o.customerPhone}, ${o.customerEmail ?? null}, ${o.city}, ${o.address}, ${o.storeId}, ${o.paymentMethod}, ${o.paymentStatus}, ${o.paymentRef ?? null}, ${o.status}, ${JSON.stringify(o.items)}::jsonb, ${o.subtotal}, ${o.notes ?? null}, ${o.createdAt}, ${o.updatedAt})
          ON CONFLICT (id) DO NOTHING
        `;
      }
    }
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapProductRow(r: Record<string, unknown>): ProductRecord {
  const images = Array.isArray(r.images) ? (r.images as string[]) : [];
  const primary = r.image_url ? String(r.image_url) : images[0];
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    brandSlug: String(r.brand_slug),
    categorySlug: String(r.category_slug),
    subCategory: String(r.sub_category),
    wefDate: String(r.wef_date),
    cataloguePage: String(r.catalogue_page),
    shortDescription: String(r.short_description),
    highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
    variants: Array.isArray(r.variants)
      ? (r.variants as ProductRecord["variants"])
      : [],
    featured: Boolean(r.featured),
    imageUrl: primary,
    images: images.length > 0 ? images : primary ? [primary] : [],
    updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : undefined,
  };
}

function mapCategoryRow(r: Record<string, unknown>): CategoryRecord {
  return {
    slug: String(r.slug),
    name: String(r.name),
    shortName: String(r.short_name),
    description: String(r.description),
    iconName: String(r.icon_name),
    accentColor: String(r.accent_color),
    subCategories: Array.isArray(r.sub_categories)
      ? (r.sub_categories as string[])
      : [],
    brandSlugs: Array.isArray(r.brand_slugs) ? (r.brand_slugs as string[]) : [],
  };
}

function mapBrandRow(r: Record<string, unknown>): Brand {
  return {
    slug: String(r.slug),
    name: String(r.name),
    tagline: String(r.tagline),
    specialty: String(r.specialty),
    badgeColor: String(r.badge_color),
    featured: Boolean(r.featured),
    isPartnerShowcaseOnly: Boolean(r.is_partner_showcase_only),
  };
}

function mapOrderRow(r: Record<string, unknown>): OrderRecord {
  return {
    id: String(r.id),
    orderNumber: String(r.order_number),
    userId: r.user_id ? String(r.user_id) : undefined,
    customerCode: r.customer_code ? String(r.customer_code) : undefined,
    customerName: String(r.customer_name),
    customerPhone: String(r.customer_phone),
    customerEmail: r.customer_email ? String(r.customer_email) : undefined,
    city: String(r.city),
    address: String(r.address),
    storeId: String(r.store_id),
    paymentMethod: String(r.payment_method) as OrderRecord["paymentMethod"],
    paymentStatus: String(r.payment_status) as OrderRecord["paymentStatus"],
    paymentRef: r.payment_ref ? String(r.payment_ref) : undefined,
    status: String(r.status) as OrderRecord["status"],
    expectedDeliveryDate: r.expected_delivery_date
      ? String(r.expected_delivery_date)
      : undefined,
    deliveryNote: r.delivery_note ? String(r.delivery_note) : undefined,
    fulfilledAt: r.fulfilled_at
      ? new Date(String(r.fulfilled_at)).toISOString()
      : undefined,
    items: Array.isArray(r.items) ? (r.items as OrderRecord["items"]) : [],
    subtotal: Number(r.subtotal ?? 0),
    notes: r.notes ? String(r.notes) : undefined,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

function mapUserRow(r: Record<string, unknown>): UserRecord {
  const hasPassword = Boolean(r.password_hash);
  const hasGoogle = Boolean(r.google_sub);
  let provider: AuthProviderType = "EMAIL";
  if (hasGoogle && hasPassword) provider = "BOTH";
  else if (hasGoogle) provider = "GOOGLE";
  else if (r.auth_provider === "BOTH" || r.auth_provider === "GOOGLE") {
    provider = r.auth_provider;
  }

  return {
    id: String(r.id),
    customerCode: r.customer_code ? String(r.customer_code) : `B11-${String(r.id).slice(-6).toUpperCase()}`,
    email: String(r.email),
    name: String(r.name),
    phone: r.phone ? String(r.phone) : undefined,
    city: r.city ? String(r.city) : undefined,
    address: r.address ? String(r.address) : undefined,
    avatar: r.avatar ? String(r.avatar) : undefined,
    googleSub: r.google_sub ? String(r.google_sub) : undefined,
    role: r.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    authProvider: provider,
    hasPassword,
    wishlistCount: r.wishlist_count !== undefined ? Number(r.wishlist_count) : undefined,
    ordersCount: r.orders_count !== undefined ? Number(r.orders_count) : undefined,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

export async function getStoreDb(): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();

  const [prodRows, catRows, brandRows, orderRows] = await Promise.all([
    sql`SELECT slug, id, name, brand_slug, category_slug, sub_category, wef_date, catalogue_page, short_description, highlights, variants, featured, image_url, images, updated_at FROM b11_products ORDER BY updated_at DESC`,
    sql`SELECT slug, name, short_name, description, icon_name, accent_color, sub_categories, brand_slugs FROM b11_categories ORDER BY name ASC`,
    sql`SELECT slug, name, tagline, specialty, badge_color, featured, is_partner_showcase_only FROM b11_brands ORDER BY featured DESC, name ASC`,
    sql`SELECT id, order_number, user_id, customer_code, customer_name, customer_phone, customer_email, city, address, store_id, payment_method, payment_status, payment_ref, status, expected_delivery_date, delivery_note, fulfilled_at, items, subtotal, notes, created_at, updated_at FROM b11_orders ORDER BY created_at DESC`,
  ]);

  return {
    products: prodRows.map((r) => mapProductRow(r as Record<string, unknown>)),
    categories: catRows.map((r) => mapCategoryRow(r as Record<string, unknown>)),
    brands: brandRows.map((r) => mapBrandRow(r as Record<string, unknown>)),
    orders: orderRows.map((r) => mapOrderRow(r as Record<string, unknown>)),
    updatedAt: new Date().toISOString(),
  };
}

export async function getCatalogData(): Promise<{
  products: ProductRecord[];
  categories: CategoryRecord[];
  brands: Brand[];
}> {
  try {
    await ensureSchemaAndSeed();
    const sql = getSql();
    const [prodRows, catRows, brandRows] = await Promise.all([
      sql`SELECT slug, id, name, brand_slug, category_slug, sub_category, wef_date, catalogue_page, short_description, highlights, variants, featured, image_url, images, updated_at FROM b11_products ORDER BY updated_at DESC`,
      sql`SELECT slug, name, short_name, description, icon_name, accent_color, sub_categories, brand_slugs FROM b11_categories ORDER BY name ASC`,
      sql`SELECT slug, name, tagline, specialty, badge_color, featured, is_partner_showcase_only FROM b11_brands ORDER BY featured DESC, name ASC`,
    ]);
    return {
      products: prodRows.map((r) => mapProductRow(r as Record<string, unknown>)),
      categories: catRows.map((r) => mapCategoryRow(r as Record<string, unknown>)),
      brands: brandRows.map((r) => mapBrandRow(r as Record<string, unknown>)),
    };
  } catch (err) {
    console.warn("[getCatalogData] Falling back to static seed:", err instanceof Error ? err.message : err);
    const seed = buildInitialSeed();
    return {
      products: seed.products,
      categories: seed.categories,
      brands: seed.brands,
    };
  }
}

export async function saveStoreDb(_db: StoreDatabase): Promise<void> {
  // Kept for backwards compatibility with callers; Postgres writes happen per operation.
}

export async function upsertProduct(
  product: ProductRecord,
  originalSlug?: string
): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();

  if (originalSlug && originalSlug !== product.slug) {
    await sql`DELETE FROM b11_products WHERE slug = ${originalSlug}`;
  }

  const imagesList =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [];
  const primaryImage = product.imageUrl || imagesList[0] || null;

  await sql`
    INSERT INTO b11_products (slug, id, name, brand_slug, category_slug, sub_category, wef_date, catalogue_page, short_description, highlights, variants, featured, image_url, images, updated_at)
    VALUES (${product.slug}, ${product.id}, ${product.name}, ${product.brandSlug}, ${product.categorySlug}, ${product.subCategory}, ${product.wefDate}, ${product.cataloguePage}, ${product.shortDescription}, ${JSON.stringify(product.highlights)}::jsonb, ${JSON.stringify(product.variants)}::jsonb, ${Boolean(product.featured)}, ${primaryImage}, ${JSON.stringify(imagesList)}::jsonb, ${now})
    ON CONFLICT (slug) DO UPDATE SET
      id = EXCLUDED.id,
      name = EXCLUDED.name,
      brand_slug = EXCLUDED.brand_slug,
      category_slug = EXCLUDED.category_slug,
      sub_category = EXCLUDED.sub_category,
      wef_date = EXCLUDED.wef_date,
      catalogue_page = EXCLUDED.catalogue_page,
      short_description = EXCLUDED.short_description,
      highlights = EXCLUDED.highlights,
      variants = EXCLUDED.variants,
      featured = EXCLUDED.featured,
      image_url = EXCLUDED.image_url,
      images = EXCLUDED.images,
      updated_at = EXCLUDED.updated_at
  `;

  // Ensure brand is linked to category
  const catRows = await sql`SELECT brand_slugs FROM b11_categories WHERE slug = ${product.categorySlug}`;
  if (catRows.length > 0) {
    const currentBrands = Array.isArray(catRows[0].brand_slugs)
      ? (catRows[0].brand_slugs as string[])
      : [];
    if (product.brandSlug && !currentBrands.includes(product.brandSlug)) {
      const nextBrands = [...currentBrands, product.brandSlug];
      await sql`UPDATE b11_categories SET brand_slugs = ${JSON.stringify(nextBrands)}::jsonb WHERE slug = ${product.categorySlug}`;
    }
  }

  return getStoreDb();
}

export async function deleteProductBySlug(slug: string): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM b11_products WHERE slug = ${slug}`;
  return getStoreDb();
}

export async function upsertCategory(
  category: CategoryRecord,
  originalSlug?: string
): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();

  if (originalSlug && originalSlug !== category.slug) {
    await sql`DELETE FROM b11_categories WHERE slug = ${originalSlug}`;
    await sql`UPDATE b11_products SET category_slug = ${category.slug} WHERE category_slug = ${originalSlug}`;
  }

  await sql`
    INSERT INTO b11_categories (slug, name, short_name, description, icon_name, accent_color, sub_categories, brand_slugs)
    VALUES (${category.slug}, ${category.name}, ${category.shortName}, ${category.description}, ${category.iconName}, ${category.accentColor}, ${JSON.stringify(category.subCategories)}::jsonb, ${JSON.stringify(category.brandSlugs)}::jsonb)
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      short_name = EXCLUDED.short_name,
      description = EXCLUDED.description,
      icon_name = EXCLUDED.icon_name,
      accent_color = EXCLUDED.accent_color,
      sub_categories = EXCLUDED.sub_categories,
      brand_slugs = EXCLUDED.brand_slugs
  `;

  return getStoreDb();
}

export async function deleteCategoryBySlug(slug: string): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM b11_categories WHERE slug = ${slug}`;
  return getStoreDb();
}

export async function upsertBrand(
  brand: Brand,
  originalSlug?: string
): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();

  if (originalSlug && originalSlug !== brand.slug) {
    await sql`DELETE FROM b11_brands WHERE slug = ${originalSlug}`;
    await sql`UPDATE b11_products SET brand_slug = ${brand.slug} WHERE brand_slug = ${originalSlug}`;
  }

  await sql`
    INSERT INTO b11_brands (slug, name, tagline, specialty, badge_color, featured, is_partner_showcase_only)
    VALUES (${brand.slug}, ${brand.name}, ${brand.tagline}, ${brand.specialty}, ${brand.badgeColor}, ${brand.featured}, ${Boolean(brand.isPartnerShowcaseOnly)})
    ON CONFLICT (slug) DO UPDATE SET
      name = EXCLUDED.name,
      tagline = EXCLUDED.tagline,
      specialty = EXCLUDED.specialty,
      badge_color = EXCLUDED.badge_color,
      featured = EXCLUDED.featured,
      is_partner_showcase_only = EXCLUDED.is_partner_showcase_only
  `;

  return getStoreDb();
}

export async function deleteBrandBySlug(slug: string): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  await sql`DELETE FROM b11_brands WHERE slug = ${slug}`;
  return getStoreDb();
}

export async function assignProductsToBrandOrCategory(params: {
  productSlugs: string[];
  brandSlug?: string;
  categorySlug?: string;
  subCategory?: string;
}): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();

  for (const pSlug of params.productSlugs) {
    if (params.brandSlug) {
      await sql`UPDATE b11_products SET brand_slug = ${params.brandSlug}, updated_at = ${now} WHERE slug = ${pSlug}`;
    }
    if (params.categorySlug) {
      await sql`UPDATE b11_products SET category_slug = ${params.categorySlug}, updated_at = ${now} WHERE slug = ${pSlug}`;
    }
    if (params.subCategory) {
      await sql`UPDATE b11_products SET sub_category = ${params.subCategory}, updated_at = ${now} WHERE slug = ${pSlug}`;
    }
  }

  if (params.categorySlug && params.brandSlug) {
    const catRows = await sql`SELECT brand_slugs FROM b11_categories WHERE slug = ${params.categorySlug}`;
    if (catRows.length > 0) {
      const currentBrands = Array.isArray(catRows[0].brand_slugs)
        ? (catRows[0].brand_slugs as string[])
        : [];
      if (!currentBrands.includes(params.brandSlug)) {
        const nextBrands = [...currentBrands, params.brandSlug];
        await sql`UPDATE b11_categories SET brand_slugs = ${JSON.stringify(nextBrands)}::jsonb WHERE slug = ${params.categorySlug}`;
      }
    }
  }

  return getStoreDb();
}

export async function updateOrderById(
  id: string,
  patch: Partial<
    Pick<
      OrderRecord,
      | "status"
      | "paymentMethod"
      | "paymentStatus"
      | "paymentRef"
      | "storeId"
      | "notes"
      | "expectedDeliveryDate"
      | "deliveryNote"
      | "userId"
      | "customerCode"
    >
  >
): Promise<StoreDatabase> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();

  const existing = await sql`
    SELECT status, payment_method, payment_status, payment_ref, store_id, notes,
           expected_delivery_date, delivery_note, fulfilled_at, user_id, customer_code
    FROM b11_orders
    WHERE id = ${id}
  `;
  if (existing.length > 0) {
    const cur = existing[0];
    const nextStatus = patch.status ?? String(cur.status);
    const nextFulfilledAt =
      nextStatus === "DELIVERED"
        ? (cur.fulfilled_at ? new Date(String(cur.fulfilled_at)).toISOString() : now)
        : nextStatus === "CANCELLED"
        ? null
        : (cur.fulfilled_at ? new Date(String(cur.fulfilled_at)).toISOString() : null);

    await sql`
      UPDATE b11_orders
      SET
        status = ${nextStatus},
        payment_method = ${patch.paymentMethod ?? String(cur.payment_method)},
        payment_status = ${patch.paymentStatus ?? String(cur.payment_status)},
        payment_ref = ${patch.paymentRef !== undefined ? patch.paymentRef : (cur.payment_ref as string | null)},
        store_id = ${patch.storeId ?? String(cur.store_id)},
        notes = ${patch.notes !== undefined ? patch.notes : (cur.notes as string | null)},
        expected_delivery_date = ${patch.expectedDeliveryDate !== undefined ? (patch.expectedDeliveryDate || null) : (cur.expected_delivery_date as string | null)},
        delivery_note = ${patch.deliveryNote !== undefined ? (patch.deliveryNote || null) : (cur.delivery_note as string | null)},
        fulfilled_at = ${nextFulfilledAt},
        user_id = ${patch.userId !== undefined ? (patch.userId || null) : (cur.user_id as string | null)},
        customer_code = ${patch.customerCode !== undefined ? (patch.customerCode || null) : (cur.customer_code as string | null)},
        updated_at = ${now}
      WHERE id = ${id}
    `;
  }

  return getStoreDb();
}

export async function createOrder(input: {
  userId?: string;
  customerCode?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city: string;
  address: string;
  storeId: string;
  paymentMethod: OrderRecord["paymentMethod"];
  paymentStatus?: OrderRecord["paymentStatus"];
  paymentRef?: string;
  status?: OrderRecord["status"];
  expectedDeliveryDate?: string;
  deliveryNote?: string;
  items: OrderRecord["items"];
  notes?: string;
}): Promise<OrderRecord> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();
  const id = `ord-${crypto.randomBytes(6).toString("hex")}`;
  const numRows = await sql`SELECT COUNT(*)::int AS cnt FROM b11_orders`;
  const seq = 1001 + Number(numRows[0]?.cnt ?? 0);
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(10, 99);
  const orderNumber = `B11-${year}-${seq}${suffix}`;
  const subtotal = input.items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);

  let resolvedUserId = input.userId || null;
  let resolvedCode = input.customerCode || null;
  if (!resolvedUserId && input.customerEmail) {
    const matched = await sql`SELECT id, customer_code FROM b11_users WHERE LOWER(email) = ${input.customerEmail.trim().toLowerCase()} LIMIT 1`;
    if (matched.length > 0) {
      resolvedUserId = String(matched[0].id);
      resolvedCode = matched[0].customer_code ? String(matched[0].customer_code) : null;
    }
  }

  const rows = await sql`
    INSERT INTO b11_orders (
      id, order_number, user_id, customer_code, customer_name, customer_phone, customer_email,
      city, address, store_id, payment_method, payment_status, payment_ref, status,
      expected_delivery_date, delivery_note, items, subtotal, notes, created_at, updated_at
    )
    VALUES (
      ${id}, ${orderNumber}, ${resolvedUserId}, ${resolvedCode}, ${input.customerName}, ${input.customerPhone}, ${input.customerEmail?.trim().toLowerCase() || null},
      ${input.city}, ${input.address}, ${input.storeId}, ${input.paymentMethod}, ${input.paymentStatus || "PENDING"}, ${input.paymentRef || null}, ${input.status || "QUOTE_REQUESTED"},
      ${input.expectedDeliveryDate || null}, ${input.deliveryNote || null}, ${JSON.stringify(input.items)}::jsonb, ${subtotal}, ${input.notes || null}, ${now}, ${now}
    )
    RETURNING *
  `;
  return mapOrderRow(rows[0] as Record<string, unknown>);
}

export async function getOrdersForUser(userId: string, email: string): Promise<OrderRecord[]> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const cleanEmail = email.trim().toLowerCase();
  const rows = await sql`
    SELECT id, order_number, user_id, customer_code, customer_name, customer_phone, customer_email,
           city, address, store_id, payment_method, payment_status, payment_ref, status,
           expected_delivery_date, delivery_note, fulfilled_at, items, subtotal, notes, created_at, updated_at
    FROM b11_orders
    WHERE user_id = ${userId} OR LOWER(COALESCE(customer_email, '')) = ${cleanEmail}
    ORDER BY created_at DESC
  `;
  return rows.map((r) => mapOrderRow(r as Record<string, unknown>));
}

async function generateUniqueCustomerCode(): Promise<string> {
  const sql = getSql();
  for (let i = 0; i < 6; i++) {
    const candidate = generateCustomerCode();
    const exists = await sql`SELECT 1 FROM b11_users WHERE customer_code = ${candidate} LIMIT 1`;
    if (exists.length === 0) return candidate;
  }
  return `B11-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function upsertGoogleUser(params: {
  email: string;
  name: string;
  avatar?: string;
  googleSub: string;
  defaultRole: "ADMIN" | "CUSTOMER";
}): Promise<UserRecord> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();
  const email = params.email.trim().toLowerCase();
  const id = `usr_${crypto.createHash("sha256").update(email).digest("hex").slice(0, 16)}`;

  const existing = await sql`
    SELECT id, customer_code, role, password_hash, phone, city, address, created_at
    FROM b11_users
    WHERE email = ${email}
    LIMIT 1
  `;

  const customerCode =
    existing.length > 0 && existing[0].customer_code
      ? String(existing[0].customer_code)
      : await generateUniqueCustomerCode();

  const role: "ADMIN" | "CUSTOMER" =
    existing.length > 0 && existing[0].role === "ADMIN"
      ? "ADMIN"
      : params.defaultRole;

  const hasPassword = existing.length > 0 && Boolean(existing[0].password_hash);
  const authProvider: AuthProviderType = hasPassword ? "BOTH" : "GOOGLE";

  const rows = await sql`
    INSERT INTO b11_users (id, customer_code, email, name, avatar, google_sub, auth_provider, role, created_at, updated_at)
    VALUES (${id}, ${customerCode}, ${email}, ${params.name}, ${params.avatar ?? null}, ${params.googleSub}, ${authProvider}, ${role}, ${now}, ${now})
    ON CONFLICT (email) DO UPDATE SET
      customer_code = COALESCE(b11_users.customer_code, EXCLUDED.customer_code),
      name = COALESCE(NULLIF(b11_users.name, ''), EXCLUDED.name),
      avatar = COALESCE(EXCLUDED.avatar, b11_users.avatar),
      google_sub = EXCLUDED.google_sub,
      auth_provider = CASE WHEN b11_users.password_hash IS NOT NULL THEN 'BOTH' ELSE 'GOOGLE' END,
      role = CASE WHEN b11_users.role = 'ADMIN' THEN 'ADMIN' ELSE EXCLUDED.role END,
      updated_at = EXCLUDED.updated_at
    RETURNING *
  `;

  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function registerEmailUser(params: {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role?: "ADMIN" | "CUSTOMER";
}): Promise<UserRecord> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();
  const email = params.email.trim().toLowerCase();
  const id = `usr_${crypto.createHash("sha256").update(email).digest("hex").slice(0, 16)}`;
  const customerCode = await generateUniqueCustomerCode();

  const rows = await sql`
    INSERT INTO b11_users (id, customer_code, email, name, phone, password_hash, auth_provider, role, created_at, updated_at)
    VALUES (${id}, ${customerCode}, ${email}, ${params.name.trim()}, ${params.phone?.trim() || null}, ${params.passwordHash}, 'EMAIL', ${params.role || "CUSTOMER"}, ${now}, ${now})
    RETURNING *
  `;
  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function getUserWithPasswordByEmail(email: string): Promise<{
  user: UserRecord;
  passwordHash: string | null;
} | null> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const cleanEmail = email.trim().toLowerCase();
  const rows = await sql`SELECT * FROM b11_users WHERE LOWER(email) = ${cleanEmail} LIMIT 1`;
  if (rows.length === 0) return null;
  const row = rows[0] as Record<string, unknown>;
  return {
    user: mapUserRow(row),
    passwordHash: row.password_hash ? String(row.password_hash) : null,
  };
}

export async function getUserById(id: string): Promise<UserRecord | null> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`SELECT * FROM b11_users WHERE id = ${id} LIMIT 1`;
  if (rows.length === 0) return null;
  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function updateUserProfile(
  id: string,
  patch: { name?: string; phone?: string; city?: string; address?: string }
): Promise<UserRecord | null> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();
  const rows = await sql`
    UPDATE b11_users
    SET
      name = COALESCE(${patch.name?.trim() || null}, name),
      phone = ${patch.phone !== undefined ? (patch.phone.trim() || null) : null},
      city = ${patch.city !== undefined ? (patch.city.trim() || null) : null},
      address = ${patch.address !== undefined ? (patch.address.trim() || null) : null},
      updated_at = ${now}
    WHERE id = ${id}
    RETURNING *
  `;
  if (rows.length === 0) return null;
  return mapUserRow(rows[0] as Record<string, unknown>);
}

export async function updateUserPassword(
  id: string,
  passwordHash: string
): Promise<void> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const now = new Date().toISOString();
  await sql`
    UPDATE b11_users
    SET
      password_hash = ${passwordHash},
      auth_provider = CASE WHEN google_sub IS NOT NULL THEN 'BOTH' ELSE 'EMAIL' END,
      updated_at = ${now}
    WHERE id = ${id}
  `;
}

export async function getAllUsersWithStats(): Promise<UserRecord[]> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    SELECT u.*,
      (SELECT COUNT(*)::int FROM b11_wishlist w WHERE w.user_id = u.id) AS wishlist_count,
      (SELECT COUNT(*)::int FROM b11_orders o WHERE o.user_id = u.id OR LOWER(COALESCE(o.customer_email, '')) = LOWER(u.email)) AS orders_count
    FROM b11_users u
    ORDER BY u.created_at DESC
  `;
  return rows.map((r) => mapUserRow(r as Record<string, unknown>));
}

export async function getUserWishlistSlugs(userId: string): Promise<string[]> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    SELECT product_slug FROM b11_wishlist
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;
  return rows.map((r) => String(r.product_slug));
}

export async function toggleWishlistItem(
  userId: string,
  productSlug: string
): Promise<{ liked: boolean; slugs: string[] }> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const existing = await sql`
    SELECT 1 FROM b11_wishlist WHERE user_id = ${userId} AND product_slug = ${productSlug} LIMIT 1
  `;
  let liked = false;
  if (existing.length > 0) {
    await sql`DELETE FROM b11_wishlist WHERE user_id = ${userId} AND product_slug = ${productSlug}`;
    liked = false;
  } else {
    await sql`
      INSERT INTO b11_wishlist (user_id, product_slug)
      VALUES (${userId}, ${productSlug})
      ON CONFLICT (user_id, product_slug) DO NOTHING
    `;
    liked = true;
  }
  const slugs = await getUserWishlistSlugs(userId);
  return { liked, slugs };
}

export async function saveMediaToDb(params: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<string> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const base64 = params.buffer.toString("base64");
  await sql`
    INSERT INTO b11_media (filename, mime_type, data_base64, size_bytes)
    VALUES (${params.filename}, ${params.mimeType}, ${base64}, ${params.buffer.length})
    ON CONFLICT (filename) DO UPDATE SET
      mime_type = EXCLUDED.mime_type,
      data_base64 = EXCLUDED.data_base64,
      size_bytes = EXCLUDED.size_bytes
  `;
  return `/api/media/${encodeURIComponent(params.filename)}`;
}

export async function getMediaFromDb(filename: string): Promise<{
  mimeType: string;
  buffer: Buffer;
} | null> {
  await ensureSchemaAndSeed();
  const sql = getSql();
  const rows = await sql`
    SELECT mime_type, data_base64
    FROM b11_media
    WHERE filename = ${filename}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return {
    mimeType: String(rows[0].mime_type),
    buffer: Buffer.from(String(rows[0].data_base64), "base64"),
  };
}
