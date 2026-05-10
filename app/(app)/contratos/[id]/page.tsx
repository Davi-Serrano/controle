import { notFound } from "next/navigation";
import { ContractDetail, type ContractJson } from "@/components/contract-detail";
import { enrichContractLike } from "@/lib/api-serialize";
import { prisma } from "@/lib/prisma";
import { getPrioritySettingsRow } from "@/lib/priority-settings-store";

export default async function ContratoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ movido?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const row = await prisma.contract.findUnique({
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

  const initial: ContractJson = {
    id: enriched.id,
    contractNumber: enriched.contractNumber,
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
    <ContractDetail
      initial={initial}
      phases={phases}
      showMoveBanner={sp.movido === "1"}
    />
  );
}
