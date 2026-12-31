import { NextResponse } from "next/server";
import {
  createSessionToken,
  createUserSessionToken,
  isAllowedAdminEmail,
  setAdminSessionCookie,
  setUserSessionCookie,
} from "@/lib/admin-auth";
import { getUserWithPasswordByEmail } from "@/lib/admin-store";
import { verifyPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const found = await getUserWithPasswordByEmail(email);
    if (!found) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!found.passwordHash) {
      return NextResponse.json(
        {
          error:
            "This account uses Google Sign-In. Click Continue with Google, or use Forgot Password to set a password.",
        },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, found.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { user } = found;
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");

    const userToken = createUserSessionToken({
      id: user.id,
      customerCode: user.customerCode,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
    });
    await setUserSessionCookie(userToken, isHttps);

    if (user.role === "ADMIN" || isAllowedAdminEmail(user.email)) {
      const adminToken = createSessionToken({
        email: user.email,
        name: user.name,
        role: "ADMIN",
      });
      await setAdminSessionCookie(adminToken, isHttps);
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        customerCode: user.customerCode,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
