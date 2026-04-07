import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireEdit } from "@/lib/api-auth";
import {
  newBiddingUpdateSchema,
  newBiddingPatchToPrisma,
} from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = await prisma.newBiddingCase.findUnique({ where: { id } });
  if (!row) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  return NextResponse.json(row);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const denied = await requireEdit();
  if (denied) return denied;

  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = newBiddingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validação", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = newBiddingPatchToPrisma(parsed.data);
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nenhum campo para atualizar." }, { status: 400 });
  }
  const existing = await prisma.newBiddingCase.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });

  const updated = await prisma.newBiddingCase.update({
    where: { id },
    data,
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const denied = await requireEdit();
  if (denied) return denied;

  const { id } = await ctx.params;
  const existing = await prisma.newBiddingCase.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });

  await prisma.newBiddingCase.update({
    where: { id },
    data: { isArchived: true },
  });
  return NextResponse.json({ ok: true });
}
