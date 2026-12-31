import crypto from "crypto";
import { cookies } from "next/headers";
import type { AdminRole, AdminSession } from "@/types/admin";

const COOKIE_NAME = "b11_admin_session";
const USER_COOKIE_NAME = "b11_user_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface UserSession {
  id: string;
  customerCode: string;
  email: string;
  name: string;
  avatar?: string;
  role: "ADMIN" | "CUSTOMER";
  exp: number;
}

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    "build11-matel-group-local-dev-secret-change-in-prod"
  );
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@build11.in",
    password: process.env.ADMIN_PASSWORD || "Build11@2026",
    name: process.env.ADMIN_NAME || "Build 11 Admin",
    role: "SUPER_ADMIN" as AdminRole,
  };
}

export function isAllowedAdminEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  const configured = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "admin@build11.in")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return configured.includes(clean);
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

function createSignedToken<T extends object>(payload: T): string {
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

function verifySignedToken<T extends { exp?: number }>(
  token: string | undefined
): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expected = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as T;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createSessionToken(session: Omit<AdminSession, "exp">): string {
  return createSignedToken<AdminSession>({
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  return verifySignedToken<AdminSession>(token);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  return verifySessionToken(jar.get(COOKIE_NAME)?.value);
}

export async function setAdminSessionCookie(token: string, isSecure = false) {
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export function createUserSessionToken(session: Omit<UserSession, "exp">): string {
  return createSignedToken<UserSession>({
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
}

export async function getUserSession(): Promise<UserSession | null> {
  const jar = await cookies();
  return verifySignedToken<UserSession>(jar.get(USER_COOKIE_NAME)?.value);
}

export async function setUserSessionCookie(token: string, isSecure = false) {
  const jar = await cookies();
  jar.set(USER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearUserSessionCookie() {
  const jar = await cookies();
  jar.delete(USER_COOKIE_NAME);
}
