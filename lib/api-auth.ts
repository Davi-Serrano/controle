import { NextResponse } from "next/server";
import { isEditMode } from "@/lib/edit-session";

export async function requireEdit(): Promise<NextResponse | null> {
  const ok = await isEditMode();
  if (!ok) {
    return NextResponse.json({ error: "Modo edição necessário." }, { status: 403 });
  }
  return null;
}
