import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureSchemaAndSeed, getUserWithPasswordByEmail } from "@/lib/admin-store";
import { getSql } from "@/lib/db";
import { sendPasswordResetOtpEmail } from "@/lib/mailer";
import { generateOtp, hashSha256 } from "@/lib/password";

const OTP_EXPIRY_MINUTES = 10;
const COOLDOWN_SECONDS = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid registered email address." },
        { status: 400 }
      );
    }

    await ensureSchemaAndSeed();
    const sql = getSql();

    // Enforce 60-second resend cooldown per email
    const recent = await sql`
      SELECT created_at
      FROM b11_password_resets
      WHERE LOWER(email) = ${email}
        AND used_at IS NULL
        AND created_at > NOW() - INTERVAL '60 seconds'
      ORDER BY created_at DESC
      LIMIT 1
    `;
    if (recent.length > 0) {
      return NextResponse.json(
        {
          error: `Please wait ${COOLDOWN_SECONDS} seconds before requesting another OTP.`,
          resendCooldownSeconds: COOLDOWN_SECONDS,
        },
        { status: 429 }
      );
    }

    const found = await getUserWithPasswordByEmail(email);
    if (!found) {
      // Return a generic success response to avoid email enumeration
      return NextResponse.json({
        success: true,
        message:
          "If an account exists for that email, a 6-digit OTP has been sent.",
        expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
        resendCooldownSeconds: COOLDOWN_SECONDS,
      });
    }

    const otp = generateOtp();
    const otpHash = hashSha256(`${email}:${otp}`);
    const resetId = `prt_${crypto.randomBytes(8).toString("hex")}`;
    const expiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    ).toISOString();

    // Invalidate older unused reset requests for this user
    await sql`
      UPDATE b11_password_resets
      SET used_at = NOW()
      WHERE user_id = ${found.user.id} AND used_at IS NULL
    `;

    await sql`
      INSERT INTO b11_password_resets (id, user_id, email, otp_hash, expires_at)
      VALUES (${resetId}, ${found.user.id}, ${email}, ${otpHash}, ${expiresAt})
    `;

    const mailResult = await sendPasswordResetOtpEmail({
      to: email,
      name: found.user.name,
      otp,
      expiryMinutes: OTP_EXPIRY_MINUTES,
    });

    if (mailResult.mode === "error") {
      return NextResponse.json(
        { error: "Unable to send OTP email right now. Please try again later." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        mailResult.mode === "smtp"
          ? "A 6-digit OTP has been sent to your registered email address."
          : "OTP generated in local mode (add GMAIL_SMTP_USER & GMAIL_SMTP_APP_PASSWORD in .env to send live emails).",
      deliveryMode: mailResult.mode,
      ...(mailResult.mode === "dev-preview" && process.env.NODE_ENV !== "production"
        ? { devPreviewOtp: otp }
        : {}),
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: COOLDOWN_SECONDS,
    });
  } catch (err) {
    console.error("Forgot password request error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
