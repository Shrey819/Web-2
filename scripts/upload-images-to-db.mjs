import fs from "fs/promises";
import path from "path";
import { neon } from "@neondatabase/serverless";

const directUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!directUrl) {
  throw new Error("DATABASE_URL_UNPOOLED or DATABASE_URL is required");
}

const sql = neon(directUrl);
const ASSETS_DIR = path.join(process.cwd(), "public", "catalogue-assets");

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".svg") return "image/svg+xml";
  return "application/octet-stream";
}

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS b11_media (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const entries = await fs.readdir(ASSETS_DIR, { withFileTypes: true });
  const imageFiles = entries
    .filter((e) => e.isFile() && /\.(png|jpe?g|webp|svg)$/i.test(e.name))
    .map((e) => e.name);

  console.log(`Found ${imageFiles.length} image files in public/catalogue-assets/`);

  let uploaded = 0;
  for (const filename of imageFiles) {
    const filePath = path.join(ASSETS_DIR, filename);
    const buffer = await fs.readFile(filePath);
    const mimeType = getMimeType(filename);
    const base64 = buffer.toString("base64");

    await sql`
      INSERT INTO b11_media (filename, mime_type, data_base64, size_bytes)
      VALUES (${filename}, ${mimeType}, ${base64}, ${buffer.length})
      ON CONFLICT (filename) DO UPDATE SET
        mime_type = EXCLUDED.mime_type,
        data_base64 = EXCLUDED.data_base64,
        size_bytes = EXCLUDED.size_bytes
    `;
    uploaded++;
  }

  console.log(`Uploaded ${uploaded} images into b11_media.`);

  // Update b11_products image_url & images JSONB from /catalogue-assets/<file> to /api/media/<file>
  const products = await sql`SELECT slug, image_url, images FROM b11_products`;
  let updatedProducts = 0;

  for (const p of products) {
    const oldUrl = p.image_url ? String(p.image_url) : "";
    const newUrl = oldUrl.startsWith("/catalogue-assets/")
      ? oldUrl.replace("/catalogue-assets/", "/api/media/")
      : oldUrl;

    const oldImages = Array.isArray(p.images) ? p.images : [];
    const newImages = (oldImages.length > 0 ? oldImages : newUrl ? [newUrl] : []).map(
      (u) =>
        typeof u === "string" && u.startsWith("/catalogue-assets/")
          ? u.replace("/catalogue-assets/", "/api/media/")
          : u
    );

    if (
      newUrl !== oldUrl ||
      JSON.stringify(newImages) !== JSON.stringify(oldImages)
    ) {
      await sql`
        UPDATE b11_products
        SET image_url = ${newUrl || null}, images = ${JSON.stringify(newImages)}::jsonb
        WHERE slug = ${String(p.slug)}
      `;
      updatedProducts++;
    }
  }

  console.log(`Updated ${updatedProducts} products in b11_products to use /api/media/...`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
