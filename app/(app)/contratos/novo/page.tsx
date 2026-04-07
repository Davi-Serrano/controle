import { ContractNew } from "@/components/contract-new";
import { prisma } from "@/lib/prisma";

export default async function NovoContratoPage() {
  const phases = await prisma.proceduralPhase.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
  return <ContractNew phases={phases} />;
}
