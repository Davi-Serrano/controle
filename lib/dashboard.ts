import { prisma } from "@/lib/prisma";
import { addDays, startOfDay } from "date-fns";

export async function getDashboardData(filters?: {
  dueDays?: number;
}) {
  const horizon = filters?.dueDays ?? 90;
  const until = addDays(startOfDay(new Date()), horizon);

  const [cActive, aActive, nActive] = await Promise.all([
    prisma.contract.count({ where: { isArchived: false } }),
    prisma.minutesAta.count({ where: { isArchived: false } }),
    prisma.newBiddingCase.count({ where: { isArchived: false } }),
  ]);

  const [cDue, aDue, nDue] = await Promise.all([
    prisma.contract.count({
      where: {
        isArchived: false,
        dueDate: { lte: until, gte: startOfDay(new Date()) },
      },
    }),
    prisma.minutesAta.count({
      where: {
        isArchived: false,
        dueDate: { lte: until, gte: startOfDay(new Date()) },
      },
    }),
    prisma.newBiddingCase.count({
      where: {
        isArchived: false,
        dueDate: { lte: until, gte: startOfDay(new Date()) },
      },
    }),
  ]);

  const contracts = await prisma.contract.findMany({
    where: { isArchived: false },
    select: {
      id: true,
      contractNumber: true,
      dueDate: true,
      proceduralPhase: { select: { name: true } },
    },
  });

  const atas = await prisma.minutesAta.findMany({
    where: { isArchived: false },
    select: {
      id: true,
      arpNumber: true,
      dueDate: true,
      proceduralPhase: { select: { name: true } },
    },
  });

  const phaseCount = new Map<string, number>();
  for (const row of contracts) {
    const n = row.proceduralPhase?.name ?? "(sem fase)";
    phaseCount.set(n, (phaseCount.get(n) ?? 0) + 1);
  }
  for (const row of atas) {
    const n = row.proceduralPhase?.name ?? "(sem fase)";
    phaseCount.set(n, (phaseCount.get(n) ?? 0) + 1);
  }

  const phaseDistribution = [...phaseCount.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const upcomingContracts = contracts
    .filter((c) => c.dueDate && c.dueDate <= until)
    .sort((a, b) => (a.dueDate?.getTime() ?? 0) - (b.dueDate?.getTime() ?? 0))
    .slice(0, 8);

  const upcomingAtas = atas
    .filter((c) => c.dueDate && c.dueDate <= until)
    .sort((a, b) => (a.dueDate?.getTime() ?? 0) - (b.dueDate?.getTime() ?? 0))
    .slice(0, 8);

  return {
    totals: {
      contracts: cActive,
      atas: aActive,
      novaLicitacao: nActive,
      all: cActive + aActive + nActive,
    },
    dueSoon: {
      contracts: cDue,
      atas: aDue,
      novaLicitacao: nDue,
      horizonDays: horizon,
    },
    phaseDistribution,
    upcomingContracts,
    upcomingAtas,
  };
}
