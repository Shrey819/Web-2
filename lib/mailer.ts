import nodemailer from "nodemailer";

export function isMailerConfigured(): boolean {
  const hasGmail = Boolean(
    process.env.GMAIL_SMTP_USER?.trim() &&
      process.env.GMAIL_SMTP_APP_PASSWORD?.trim()
  );
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
  return hasGmail || hasSmtp;
}

function createTransporter() {
  if (process.env.GMAIL_SMTP_USER && process.env.GMAIL_SMTP_APP_PASSWORD) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_SMTP_USER.trim(),
        pass: process.env.GMAIL_SMTP_APP_PASSWORD.trim(),
      },
    });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim(),
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.trim(),
    },
  });
}

export async function sendPasswordResetOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
  expiryMinutes?: number;
}): Promise<{
  sent: boolean;
  mode: "smtp" | "dev-preview" | "error";
  error?: string;
}> {
  const expiryMinutes = params.expiryMinutes ?? 10;

  if (!isMailerConfigured()) {
    console.info(
      `[Build 11 Auth] SMTP not configured. Password reset OTP for ${params.to}: ${params.otp} (valid ${expiryMinutes}m)`
    );
    return { sent: false, mode: "dev-preview" };
  }

  const fromEmail =
    process.env.SMTP_FROM ||
    process.env.GMAIL_SMTP_USER ||
    process.env.SMTP_USER ||
    "no-reply@build11.in";

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#faf8f5;border-radius:16px;border:1px solid #e2e8f0;">
      <div style="margin-bottom:16px;">
        <span style="display:inline-block;background:#9f1239;color:#ffffff;font-weight:800;font-size:14px;padding:6px 12px;border-radius:8px;">Build 11</span>
        <span style="margin-left:8px;color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;">Matel Group</span>
      </div>
      <h2 style="margin:0 0 8px;color:#0f172a;font-size:20px;">Reset Your Password</h2>
      <p style="margin:0 0 20px;color:#475569;font-size:14px;line-height:1.5;">
        Hi ${params.name}, use the 6-digit verification code below to reset your Build 11 account password. This OTP expires in <strong>${expiryMinutes} minutes</strong>.
      </p>
      <div style="background:#ffffff;border:2px dashed #9f1239;border-radius:12px;padding:18px;text-align:center;margin:20px 0;">
        <span style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:0.28em;color:#9f1239;">${params.otp}</span>
      </div>
      <p style="margin:0;color:#64748b;font-size:12px;">
        If you didn&apos;t request a password reset, you can safely ignore this email. Never share this OTP with anyone.
      </p>
    </div>
  `;

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Build 11 by Matel Group" <${fromEmail}>`,
      to: params.to,
      subject: `${params.otp} is your Build 11 password reset OTP`,
      text: `Your Build 11 password reset OTP is ${params.otp}. It expires in ${expiryMinutes} minutes.`,
      html,
    });
    return { sent: true, mode: "smtp" };
  } catch (err) {
    console.error("Failed to send OTP email:", err);
    return {
      sent: false,
      mode: "error",
      error: err instanceof Error ? err.message : "Failed to send email.",
    };
  }
}
