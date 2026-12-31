import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/admin-auth";
import {
  getUserWithPasswordByEmail,
  updateUserPassword,
} from "@/lib/admin-store";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/password";

export async function POST(req: Request) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body?.currentPassword || "");
    const newPassword = String(body?.newPassword || "");

    const pwError = validatePasswordStrength(newPassword);
    if (pwError) {
      return NextResponse.json({ error: pwError }, { status: 400 });
    }

    const found = await getUserWithPasswordByEmail(session.email);
    if (!found) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (found.passwordHash && !verifyPassword(currentPassword, found.passwordHash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const nextHash = hashPassword(newPassword);
    await updateUserPassword(found.user.id, nextHash);

    return NextResponse.json({
      success: true,
      message: found.passwordHash
        ? "Password changed successfully."
        : "Password created! You can now sign in using Google or your email & password.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to update password." },
      { status: 500 }
    );
  }
}
