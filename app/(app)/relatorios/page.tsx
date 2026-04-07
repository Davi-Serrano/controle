import { RelatorioGerencial } from "@/components/relatorio-gerencial";
import { enrichContractLike } from "@/lib/api-serialize";
import { prisma } from "@/lib/prisma";
import { getPrioritySettingsRow } from "@/lib/priority-settings-store";

export default async function RelatoriosPage() {
  const limits = await getPrioritySettingsRow();
  const lim = {
    altaAteDias: limits.altaAteDias,
    mediaDeDias: limits.mediaDeDias,
    mediaAteDias: limits.mediaAteDias,
    baixaAcimaDias: limits.baixaAcimaDias,
  };

  const [contractsRaw, atasRaw, novos] = await Promise.all([
    prisma.contract.findMany({
      where: { isArchived: false },
      orderBy: { dueDate: "asc" },
      include: { proceduralPhase: { select: { name: true } } },
    }),
    prisma.minutesAta.findMany({
      where: { isArchived: false },
      orderBy: { dueDate: "asc" },
      include: { proceduralPhase: { select: { name: true } } },
    }),
    prisma.newBiddingCase.findMany({
      where: { isArchived: false },
      orderBy: { dueDate: "asc" },
    }),
  ]);

  const contracts = contractsRaw.map((c) => {
    const e = enrichContractLike(c, lim);
    return {
      id: e.id,
      contractNumber: e.contractNumber,
      object: e.object,
      items: c.items,
      responsible: e.responsible,
      dueDate: c.dueDate?.toISOString() ?? null,
      proceduralPhase: c.proceduralPhase,
      comments: c.comments,
      computedPriority: e.computedPriority,
      daysRemaining: e.daysRemaining,
    };
  });

  const atas = atasRaw.map((a) => {
    const e = enrichContractLike(a, lim);
    return {
      id: e.id,
      arpNumber: e.arpNumber,
      object: e.object,
      items: a.items,
      responsible: e.responsible,
      dueDate: a.dueDate?.toISOString() ?? null,
      proceduralPhase: a.proceduralPhase,
      comments: a.comments,
      computedPriority: e.computedPriority,
      daysRemaining: e.daysRemaining,
    };
  });

  return (
    <RelatorioGerencial
      contracts={contracts}
      atas={atas}
      novos={novos.map((n) => ({
        ...n,
        dueDate: n.dueDate?.toISOString() ?? null,
        protocolDeadline: n.protocolDeadline?.toISOString() ?? null,
      }))}
    />
  );
}
