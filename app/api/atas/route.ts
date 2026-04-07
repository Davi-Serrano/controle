import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireEdit } from "@/lib/api-auth";
import { ataCreateSchema, ataBodyToPrisma } from "@/lib/validators";
import { ataOrderBy, ataWhere } from "@/lib/list-query";
import { enrichContractLike } from "@/lib/api-serialize";
import { getPrioritySettingsRow } from "@/lib/priority-settings-store";

const includePhase = { proceduralPhase: { select: { id: true, name: true } } };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const where = ataWhere({
    q: searchParams.get("q"),
    responsible: searchParams.get("responsible"),
    proceduralPhaseId: searchParams.get("proceduralPhaseId"),
    dueFrom: searchParams.get("dueFrom"),
    dueTo: searchParams.get("dueTo"),
    sort: searchParams.get("sort"),
    archived: searchParams.get("archived"),
  });
  const orderBy = ataOrderBy(searchParams.get("sort"));
  const priorityFilter = searchParams.get("priority")?.trim() || "";

  const limits = await getPrioritySettingsRow();
  const lim = {
    altaAteDias: limits.altaAteDias,
    mediaDeDias: limits.mediaDeDias,
    mediaAteDias: limits.mediaAteDias,
    baixaAcimaDias: limits.baixaAcimaDias,
  };

  const items = await prisma.minutesAta.findMany({
    where,
    orderBy,
    include: includePhase,
  });

  let out = items.map((row) => enrichContractLike(row, lim));
  if (priorityFilter) {
    out = out.filter((r) => r.computedPriority === priorityFilter);
  }

  return NextResponse.json(out);
}

export async function POST(req: Request) {
  const denied = await requireEdit();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = ataCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validação", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const created = await prisma.minutesAta.create({
    data: ataBodyToPrisma(parsed.data),
    include: includePhase,
  });
  const limits = await getPrioritySettingsRow();
  const lim = {
    altaAteDias: limits.altaAteDias,
    mediaDeDias: limits.mediaDeDias,
    mediaAteDias: limits.mediaAteDias,
    baixaAcimaDias: limits.baixaAcimaDias,
  };
  return NextResponse.json(enrichContractLike(created, lim), { status: 201 });
}
