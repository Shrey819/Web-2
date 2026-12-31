import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureSchemaAndSeed } from "@/lib/admin-store";
import { getSql } from "@/lib/db";
import { hashSha256, safeCompareHex } from "@/lib/password";

const MAX_ATTEMPTS = 5;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const otp = String(body?.otp || "").replace(/\D/g, "");

    if (!email || otp.length !== 6) {
      return NextResponse.json(
        { error: "Please enter a valid email and 6-digit OTP." },
        { status: 400 }
      );
    }

    await ensureSchemaAndSeed();
    const sql = getSql();

    const rows = await sql`
      SELECT id, otp_hash, attempts, expires_at
      FROM b11_password_resets
      WHERE LOWER(email) = ${email} AND used_at IS NULL
      ORDER BY created_at DESC
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "No active OTP request found. Please request a new OTP." },
        { status: 400 }
      );
    }

    const record = rows[0];
    const resetId = String(record.id);
    const attempts = Number(record.attempts ?? 0);
    const expiresAt = new Date(String(record.expires_at)).getTime();

    if (Date.now() > expiresAt) {
      await sql`UPDATE b11_password_resets SET used_at = NOW() WHERE id = ${resetId}`;
      return NextResponse.json(
        { error: "This OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (attempts >= MAX_ATTEMPTS) {
      await sql`UPDATE b11_password_resets SET used_at = NOW() WHERE id = ${resetId}`;
      return NextResponse.json(
        { error: "Too many wrong attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    const incomingHash = hashSha256(`${email}:${otp}`);
    const storedHash = String(record.otp_hash);

    if (!safeCompareHex(incomingHash, storedHash)) {
      const nextAttempts = attempts + 1;
      await sql`
        UPDATE b11_password_resets
        SET attempts = ${nextAttempts}
        WHERE id = ${resetId}
      `;
      const remaining = MAX_ATTEMPTS - nextAttempts;
      return NextResponse.json(
        {
          error:
            remaining > 0
              ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
              : "Too many wrong attempts. Please request a new OTP.",
        },
        { status: 400 }
      );
    }

    // Issue single-use reset token valid for 15 minutes
    const resetToken = crypto.randomBytes(24).toString("base64url");
    const tokenHash = hashSha256(`${email}:${resetToken}`);
    const extendedExpiry = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await sql`
      UPDATE b11_password_resets
      SET verified_at = NOW(), token_hash = ${tokenHash}, expires_at = ${extendedExpiry}
      WHERE id = ${resetId}
    `;

    return NextResponse.json({
      success: true,
      resetToken,
      message: "OTP verified. You can now set your new password.",
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json(
      { error: "Unable to verify OTP right now." },
      { status: 500 }
    );
  }
}
