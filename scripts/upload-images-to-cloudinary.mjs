import fs from "fs/promises";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import { neon } from "@neondatabase/serverless";

const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const api_key = process.env.CLOUDINARY_API_KEY?.trim();
const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();
const directUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!cloud_name || !api_key || !api_secret) {
  throw new Error("Missing CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET");
}
if (!directUrl) {
  throw new Error("Missing DATABASE_URL_UNPOOLED / DATABASE_URL");
}

cloudinary.config({ cloud_name, api_key, api_secret });
const sql = neon(directUrl);
const ASSETS_DIR = path.join(process.cwd(), "public", "catalogue-assets");

async function main() {
  const entries = await fs.readdir(ASSETS_DIR, { withFileTypes: true });
  const imageFiles = entries
    .filter((e) => e.isFile() && /\.(png|jpe?g|webp)$/i.test(e.name))
    .map((e) => e.name);

  console.log(`Uploading ${imageFiles.length} images to Cloudinary (build11/products)...`);
  const urlMap = new Map();

  for (let i = 0; i < imageFiles.length; i += 5) {
    const batch = imageFiles.slice(i, i + 5);
    await Promise.all(
      batch.map(async (filename) => {
        const publicId = filename.replace(/\.[^.]+$/, "");
        const filePath = path.join(ASSETS_DIR, filename);
        const res = await cloudinary.uploader.upload(filePath, {
          folder: "build11/products",
          public_id: publicId,
          overwrite: true,
          resource_type: "image",
        });
        urlMap.set(filename, res.secure_url);
      })
    );
    console.log(`Progress: ${Math.min(i + 5, imageFiles.length)} / ${imageFiles.length}`);
  }

  // Update Neon Postgres b11_products URLs
  const products = await sql`SELECT slug, image_url, images FROM b11_products`;
  let updatedCount = 0;

  const replaceUrl = (u) => {
    if (typeof u !== "string") return u;
    const match = u.match(/^\/(?:api\/media|catalogue-assets)\/(.+)$/);
    if (match && urlMap.has(match[1])) {
      return urlMap.get(match[1]);
    }
    return u;
  };

  for (const p of products) {
    const oldUrl = p.image_url ? String(p.image_url) : "";
    const newUrl = replaceUrl(oldUrl);
    const oldImages = Array.isArray(p.images) ? p.images : [];
    const newImages = (oldImages.length > 0 ? oldImages : newUrl ? [newUrl] : []).map(replaceUrl);

    if (newUrl !== oldUrl || JSON.stringify(newImages) !== JSON.stringify(oldImages)) {
      await sql`
        UPDATE b11_products
        SET image_url = ${newUrl || null}, images = ${JSON.stringify(newImages)}::jsonb
        WHERE slug = ${String(p.slug)}
      `;
      updatedCount++;
    }
  }
  console.log(`Updated ${updatedCount} products in Neon Postgres with Cloudinary URLs.`);

  // Update data/media-map.ts
  const mediaMapPath = path.join(process.cwd(), "data", "media-map.ts");
  let mediaMapContent = await fs.readFile(mediaMapPath, "utf8");
  for (const [filename, secureUrl] of urlMap.entries()) {
    mediaMapContent = mediaMapContent
      .replaceAll(`/api/media/${filename}`, secureUrl)
      .replaceAll(`/catalogue-assets/${filename}`, secureUrl);
  }
  await fs.writeFile(mediaMapPath, mediaMapContent, "utf8");
  console.log("Updated data/media-map.ts with Cloudinary URLs.");
}

main().catch((err) => {
  console.error("Cloudinary migration failed:", err);
  process.exit(1);
});
