import { NextResponse } from "next/server";
import {
  createSessionToken,
  getAdminCredentials,
  setAdminSessionCookie,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const creds = getAdminCredentials();
    if (email !== creds.email.toLowerCase() || password !== creds.password) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = createSessionToken({
      email: creds.email,
      name: creds.name,
      role: creds.role,
    });
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    await setAdminSessionCookie(token, isHttps);

    return NextResponse.json({
      success: true,
      user: { email: creds.email, name: creds.name, role: creds.role },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
