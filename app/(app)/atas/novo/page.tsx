import { AtaNew } from "@/components/ata-new";
import { prisma } from "@/lib/prisma";

export default async function NovaAtaPage() {
  const phases = await prisma.proceduralPhase.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
  return <AtaNew phases={phases} />;
}
