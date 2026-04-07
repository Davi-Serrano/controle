import { NextResponse } from "next/server";
import { z } from "zod";
import { requireEdit } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { validatePriorityLimits } from "@/lib/priority";
import { getPrioritySettingsRow } from "@/lib/priority-settings-store";

const SINGLETON_ID = "singleton";

const bodySchema = z.object({
  altaAteDias: z.number().int().min(0),
  mediaDeDias: z.number().int().min(0),
  mediaAteDias: z.number().int().min(0),
  baixaAcimaDias: z.number().int().min(0),
});

export async function GET() {
  const row = await getPrioritySettingsRow();
  return NextResponse.json({
    altaAteDias: row.altaAteDias,
    mediaDeDias: row.mediaDeDias,
    mediaAteDias: row.mediaAteDias,
    baixaAcimaDias: row.baixaAcimaDias,
  });
}

export async function PUT(req: Request) {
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

  const err = validatePriorityLimits(parsed.data);
  if (err) {
    return NextResponse.json({ error: err }, { status: 400 });
  }

  await prisma.prioritySettings.upsert({
    where: { id: SINGLETON_ID },
    create: { id: SINGLETON_ID, ...parsed.data },
    update: parsed.data,
  });

  const row = await getPrioritySettingsRow();
  return NextResponse.json({
    altaAteDias: row.altaAteDias,
    mediaDeDias: row.mediaDeDias,
    mediaAteDias: row.mediaAteDias,
    baixaAcimaDias: row.baixaAcimaDias,
  });
}
