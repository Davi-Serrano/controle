import { NextResponse } from "next/server";
import { isEditMode } from "@/lib/edit-session";

export async function GET() {
  const edit = await isEditMode();
  return NextResponse.json({ edit });
}
