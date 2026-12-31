import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "GOOGLE_CLIENT_ID is not configured." },
      { status: 500 }
    );
  }

  const url = new URL(req.url);
  const target = url.searchParams.get("target") === "admin" ? "admin" : "store";
  const origin = url.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  const nonce = crypto.randomBytes(16).toString("hex");
  const statePayload = JSON.stringify({ nonce, target });
  const state = Buffer.from(statePayload, "utf8").toString("base64url");

  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    url.protocol === "https:";

  const jar = await cookies();
  jar.set("b11_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 600,
  });

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  return NextResponse.redirect(googleAuthUrl.toString());
}
