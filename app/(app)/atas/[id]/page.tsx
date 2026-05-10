import { notFound } from "next/navigation";
import { AtaDetail, type AtaJson } from "@/components/ata-detail";
import { enrichContractLike } from "@/lib/api-serialize";
import { prisma } from "@/lib/prisma";
import { getPrioritySettingsRow } from "@/lib/priority-settings-store";

export default async function AtaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ movido?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const row = await prisma.minutesAta.findUnique({
    where: { id },
    include: { proceduralPhase: { select: { id: true, name: true } } },
  });
  if (!row) notFound();

  const limits = await getPrioritySettingsRow();
  const lim = {
    altaAteDias: limits.altaAteDias,
    mediaDeDias: limits.mediaDeDias,
    mediaAteDias: limits.mediaAteDias,
    baixaAcimaDias: limits.baixaAcimaDias,
  };
  const enriched = enrichContractLike(row, lim);

  const initial: AtaJson = {
    id: enriched.id,
    arpNumber: enriched.arpNumber,
    object: enriched.object,
    items: row.items,
    responsible: enriched.responsible,
    startDate: row.startDate?.toISOString() ?? null,
    dueDate: row.dueDate?.toISOString() ?? null,
    proceduralPhaseId: row.proceduralPhaseId,
    proceduralPhase: row.proceduralPhase,
    phaseDetail: row.phaseDetail,
    comments: row.comments,
    isArchived: row.isArchived,
    computedPriority: enriched.computedPriority,
    daysRemaining: enriched.daysRemaining,
  };

  const phases = await prisma.proceduralPhase.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <AtaDetail initial={initial} phases={phases} showMoveBanner={sp.movido === "1"} />
  );
}
