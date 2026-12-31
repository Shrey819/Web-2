import crypto from "crypto";
import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getAdminSession } from "@/lib/admin-auth";
import { saveMediaToDb } from "@/lib/admin-store";

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string
): Promise<string> {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error || new Error("Cloudinary upload returned no URL"));
        } else {
          resolve(result.secure_url);
        }
      }
    );
    stream.end(buffer);
  });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one image file." },
        { status: 400 }
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        { error: "Maximum 10 images per upload batch." },
        { status: 400 }
      );
    }

    const useCloudinary = hasCloudinaryConfig();
    const urls = await Promise.all(
      files.map(async (file) => {
        const ab = await file.arrayBuffer();
        const buffer = Buffer.from(ab);

        if (useCloudinary) {
          try {
            return await uploadBufferToCloudinary(buffer, "build11/products");
          } catch {
            // Fall back to Neon Postgres b11_media storage if Cloudinary rejects upload
          }
        }

        const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
        const safeBase = file.name
          .replace(/\.[^.]+$/, "")
          .toLowerCase()
          .replace(/[^a-z0-9_-]+/g, "-")
          .slice(0, 40);
        const uniqueName = `${safeBase || "img"}-${crypto.randomBytes(4).toString("hex")}.${ext || "png"}`;
        return saveMediaToDb({
          filename: uniqueName,
          mimeType: file.type || "image/png",
          buffer,
        });
      })
    );

    return NextResponse.json({ success: true, urls });
  } catch (err: unknown) {
    console.error("Upload error:", err);
    const msg =
      err instanceof Error
        ? err.message
        : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message: unknown }).message)
        : "Failed to upload images.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
