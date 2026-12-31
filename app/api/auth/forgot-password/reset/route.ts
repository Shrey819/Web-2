import { NextResponse } from "next/server";
import { ensureSchemaAndSeed, updateUserPassword } from "@/lib/admin-store";
import { getSql } from "@/lib/db";
import {
  hashPassword,
  hashSha256,
  safeCompareHex,
  validatePasswordStrength,
} from "@/lib/password";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const resetToken = String(body?.resetToken || "").trim();
    const newPassword = String(body?.newPassword || "");

    if (!email || !resetToken) {
      return NextResponse.json(
        { error: "Invalid reset session. Please restart password reset." },
        { status: 400 }
      );
    }

    const pwError = validatePasswordStrength(newPassword);
    if (pwError) {
      return NextResponse.json({ error: pwError }, { status: 400 });
    }

    await ensureSchemaAndSeed();
    const sql = getSql();

    const rows = await sql`
      SELECT id, user_id, token_hash, verified_at, expires_at
      FROM b11_password_resets
      WHERE LOWER(email) = ${email}
        AND used_at IS NULL
        AND verified_at IS NOT NULL
      ORDER BY verified_at DESC
      LIMIT 1
    `;

    if (rows.length === 0 || !rows[0].token_hash) {
      return NextResponse.json(
        { error: "Please verify your OTP first before resetting your password." },
        { status: 400 }
      );
    }

    const record = rows[0];
    const expiresAt = new Date(String(record.expires_at)).getTime();
    if (Date.now() > expiresAt) {
      await sql`UPDATE b11_password_resets SET used_at = NOW() WHERE id = ${String(record.id)}`;
      return NextResponse.json(
        { error: "Reset session expired. Please request a new OTP." },
        { status: 400 }
      );
    }

    const incomingHash = hashSha256(`${email}:${resetToken}`);
    if (!safeCompareHex(incomingHash, String(record.token_hash))) {
      return NextResponse.json(
        { error: "Invalid reset token. Please request a new OTP." },
        { status: 400 }
      );
    }

    const newHash = hashPassword(newPassword);
    await updateUserPassword(String(record.user_id), newHash);

    // Mark all open reset tokens for this user as used
    await sql`
      UPDATE b11_password_resets
      SET used_at = NOW()
      WHERE user_id = ${String(record.user_id)} AND used_at IS NULL
    `;

    return NextResponse.json({
      success: true,
      message: "Password updated successfully. You can now sign in with your new password.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Unable to update password right now." },
      { status: 500 }
    );
  }
}
