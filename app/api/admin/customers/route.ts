import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getAllUsersWithStats } from "@/lib/admin-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const customers = await getAllUsersWithStats();
  return NextResponse.json({ customers });
}
