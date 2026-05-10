import { NextResponse } from "next/server";
import { z } from "zod";
import { requireEdit } from "@/lib/api-auth";
import { moveNovaLicitacaoToContract } from "@/lib/move-between-modules";

const bodySchema = z.object({
  id: z.string().min(1),
  responsible: z.string().min(1, "Informe o responsável."),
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
    const msg = parsed.error.flatten().fieldErrors.responsible?.[0] ?? "Dados inválidos.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const result = await moveNovaLicitacaoToContract(
    parsed.data.id,
    parsed.data.responsible,
  );
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: result.status });
  }
  return NextResponse.json({ id: result.id }, { status: 201 });
}
