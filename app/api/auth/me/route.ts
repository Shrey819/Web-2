import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/admin-auth";

export async function GET() {
  const user = await getUserSession();
  return NextResponse.json({ user });
}
