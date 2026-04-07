import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireEdit } from "@/lib/api-auth";
import {
  contractUpdateSchema,
  contractPatchToPrisma,
} from "@/lib/validators";
import { enrichContractLike } from "@/lib/api-serialize";
import { getPrioritySettingsRow } from "@/lib/priority-settings-store";

const includePhase = { proceduralPhase: { select: { id: true, name: true } } };

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = await prisma.contract.findUnique({
    where: { id },
    include: includePhase,
  });
  if (!row) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  const limits = await getPrioritySettingsRow();
  const lim = {
    altaAteDias: limits.altaAteDias,
    mediaDeDias: limits.mediaDeDias,
    mediaAteDias: limits.mediaAteDias,
    baixaAcimaDias: limits.baixaAcimaDias,
  };
  return NextResponse.json(enrichContractLike(row, lim));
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

  const parsed = contractUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validação", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = contractPatchToPrisma(parsed.data);
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nenhum campo para atualizar." }, { status: 400 });
  }
  const existing = await prisma.contract.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });

  const updated = await prisma.contract.update({
    where: { id },
    data,
    include: includePhase,
  });
  const limits = await getPrioritySettingsRow();
  const lim = {
    altaAteDias: limits.altaAteDias,
    mediaDeDias: limits.mediaDeDias,
    mediaAteDias: limits.mediaAteDias,
    baixaAcimaDias: limits.baixaAcimaDias,
  };
  return NextResponse.json(enrichContractLike(updated, lim));
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const denied = await requireEdit();
  if (denied) return denied;

  const { id } = await ctx.params;
  const existing = await prisma.contract.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });

  await prisma.contract.update({
    where: { id },
    data: { isArchived: true },
  });
  return NextResponse.json({ ok: true });
}
