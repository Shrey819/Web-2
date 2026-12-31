import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  clearUserSessionCookie,
} from "@/lib/admin-auth";

export async function POST() {
  await clearUserSessionCookie();
  await clearAdminSessionCookie();
  return NextResponse.json({ success: true });
}
