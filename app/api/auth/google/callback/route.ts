import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  createUserSessionToken,
  isAllowedAdminEmail,
  setAdminSessionCookie,
  setUserSessionCookie,
} from "@/lib/admin-auth";
import { upsertGoogleUser } from "@/lib/admin-store";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const errParam = url.searchParams.get("error");

  const jar = await cookies();
  const savedState = jar.get("b11_oauth_state")?.value;
  jar.delete("b11_oauth_state");

  let target: "admin" | "store" = "store";
  try {
    if (savedState) {
      const parsed = JSON.parse(
        Buffer.from(savedState, "base64url").toString("utf8")
      ) as { target?: string };
      if (parsed.target === "admin") target = "admin";
    }
  } catch {
    // ignore
  }

  const failRedirect = (reason: string) =>
    NextResponse.redirect(
      `${origin}${target === "admin" ? "/admin/login" : "/login"}?error=${encodeURIComponent(reason)}`
    );

  if (errParam || !code || !state || !savedState || state !== savedState) {
    return failRedirect("GoogleSignInCancelled");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect("GoogleOAuthNotConfigured");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return failRedirect("GoogleTokenExchangeFailed");
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      return failRedirect("MissingAccessToken");
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    );
    if (!profileRes.ok) {
      return failRedirect("GoogleProfileFetchFailed");
    }

    const profile = (await profileRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
      email_verified?: boolean;
    };

    if (!profile.email || !profile.sub) {
      return failRedirect("MissingEmail");
    }

    const isEnvAdmin = isAllowedAdminEmail(profile.email);
    const user = await upsertGoogleUser({
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      avatar: profile.picture,
      googleSub: profile.sub,
      defaultRole: isEnvAdmin ? "ADMIN" : "CUSTOMER",
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      url.protocol === "https:";

    const userToken = createUserSessionToken({
      id: user.id,
      customerCode: user.customerCode,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
    });
    await setUserSessionCookie(userToken, isHttps);

    if (target === "admin") {
      if (user.role === "ADMIN" || isEnvAdmin) {
        const adminToken = createSessionToken({
          email: user.email,
          name: user.name,
          role: "ADMIN",
        });
        await setAdminSessionCookie(adminToken, isHttps);
        return NextResponse.redirect(`${origin}/admin`);
      }
      return failRedirect("AccessDenied");
    }

    return NextResponse.redirect(`${origin}/account`);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return failRedirect("OAuthError");
  }
}
