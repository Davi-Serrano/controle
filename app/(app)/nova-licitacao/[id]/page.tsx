import { notFound } from "next/navigation";
import { NewBiddingDetail, type NewBiddingJson } from "@/components/new-bidding-detail";
import { prisma } from "@/lib/prisma";

export default async function NovaLicitacaoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ movido?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const row = await prisma.newBiddingCase.findUnique({ where: { id } });
  if (!row) notFound();

  const initial: NewBiddingJson = {
    id: row.id,
    identifier: row.identifier,
    object: row.object,
    dueDate: row.dueDate?.toISOString() ?? null,
    updatedTotalValue: row.updatedTotalValue,
    currentSituation: row.currentSituation,
    maxTermMonths: row.maxTermMonths,
    protocolDeadline: row.protocolDeadline?.toISOString() ?? null,
    notes: row.notes,
    blockType: row.blockType,
    isArchived: row.isArchived,
  };

  return <NewBiddingDetail initial={initial} showMoveBanner={sp.movido === "1"} />;
}
