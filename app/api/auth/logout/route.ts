import { NextResponse } from "next/server";
import { clearEditSessionCookie } from "@/lib/edit-session";

export async function POST() {
  await clearEditSessionCookie();
  return NextResponse.json({ ok: true });
}
