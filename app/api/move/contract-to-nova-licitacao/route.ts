import { NextResponse } from "next/server";
import { z } from "zod";
import { requireEdit } from "@/lib/api-auth";
import { moveContractToNovaLicitacao } from "@/lib/move-between-modules";

const bodySchema = z.object({
  id: z.string().min(1),
});

export async function POST(req: Request) {
  const denied = await requireEdit();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const result = await moveContractToNovaLicitacao(parsed.data.id);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: result.status });
  }
  return NextResponse.json({ id: result.id }, { status: 201 });
}
