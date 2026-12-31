import { NextResponse } from "next/server";
import {
  createUserSessionToken,
  isAllowedAdminEmail,
  setUserSessionCookie,
} from "@/lib/admin-auth";
import { getUserWithPasswordByEmail, registerEmailUser } from "@/lib/admin-store";
import { hashPassword, validatePasswordStrength } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const password = String(body?.password || "");

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const pwError = validatePasswordStrength(password);
    if (pwError) {
      return NextResponse.json({ error: pwError }, { status: 400 });
    }

    const existing = await getUserWithPasswordByEmail(email);
    if (existing) {
      if (!existing.passwordHash && existing.user.googleSub) {
        return NextResponse.json(
          {
            error:
              "This email is already linked with Google Sign-In. Please continue with Google or use Forgot Password to set a password.",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const isEnvAdmin = isAllowedAdminEmail(email);
    const user = await registerEmailUser({
      name,
      email,
      phone,
      passwordHash,
      role: isEnvAdmin ? "ADMIN" : "CUSTOMER",
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");

    const token = createUserSessionToken({
      id: user.id,
      customerCode: user.customerCode,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
    });
    await setUserSessionCookie(token, isHttps);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        customerCode: user.customerCode,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
