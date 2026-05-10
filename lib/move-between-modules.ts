import { NEW_BIDDING_BLOCK } from "@/lib/enums";
import { formatDateBR } from "@/lib/labels";
import { prisma } from "@/lib/prisma";

export type MoveFail = { ok: false; status: number; message: string };
export type MoveOk = { ok: true; id: string };
export type MoveResult = MoveOk | MoveFail;

function todayBR(): string {
  return formatDateBR(new Date());
}

/** Único texto automático permitido: situação ao importar Contrato → Nova licitação. */
export function importSituationFromContracts(): string {
  return `Importado do módulo Contratos em ${todayBR()}`;
}

/** Único texto automático permitido: situação ao importar Ata → Nova licitação. */
export function importSituationFromAtas(): string {
  return `Importado do módulo Atas em ${todayBR()}`;
}

export async function moveNovaLicitacaoToContract(
  nlId: string,
  responsible: string,
): Promise<MoveResult> {
  const nl = await prisma.newBiddingCase.findUnique({ where: { id: nlId } });
  if (!nl) return { ok: false, status: 404, message: "Registro de nova licitação não encontrado." };
  if (nl.isArchived) {
    return { ok: false, status: 400, message: "Registro já está arquivado." };
  }
  if (nl.blockType !== NEW_BIDDING_BLOCK.EXPIRING_CONTRACT) {
    return {
      ok: false,
      status: 400,
      message: 'Só é possível enviar para Contratos registros do tipo "Contrato expirando".',
    };
  }

  const dup = await prisma.contract.findFirst({
    where: { contractNumber: nl.identifier, isArchived: false },
  });
  if (dup) {
    return {
      ok: false,
      status: 409,
      message: `Já existe um contrato ativo com o número "${nl.identifier}". Arquivue-o ou altere o identificador antes de mover.`,
    };
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const contract = await tx.contract.create({
        data: {
          contractNumber: nl.identifier,
          object: nl.object,
          items: null,
          responsible: responsible.trim(),
          startDate: null,
          dueDate: nl.dueDate,
          proceduralPhaseId: null,
          phaseDetail: null,
          comments: null,
          isArchived: false,
        },
      });
      await tx.newBiddingCase.update({
        where: { id: nlId },
        data: { isArchived: true },
      });
      return contract;
    });
    return { ok: true, id: created.id };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Erro ao mover o registro. Tente novamente.",
    };
  }
}

export async function moveNovaLicitacaoToAta(
  nlId: string,
  responsible: string,
): Promise<MoveResult> {
  const nl = await prisma.newBiddingCase.findUnique({ where: { id: nlId } });
  if (!nl) return { ok: false, status: 404, message: "Registro de nova licitação não encontrado." };
  if (nl.isArchived) {
    return { ok: false, status: 400, message: "Registro já está arquivado." };
  }
  if (nl.blockType !== NEW_BIDDING_BLOCK.CONTRACT_OR_ARP) {
    return {
      ok: false,
      status: 400,
      message: 'Só é possível enviar para Atas registros do tipo "ARP expirando".',
    };
  }

  const dup = await prisma.minutesAta.findFirst({
    where: { arpNumber: nl.identifier, isArchived: false },
  });
  if (dup) {
    return {
      ok: false,
      status: 409,
      message: `Já existe uma ata ativa com o número "${nl.identifier}". Arquivue-a ou altere o identificador antes de mover.`,
    };
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const ata = await tx.minutesAta.create({
        data: {
          arpNumber: nl.identifier,
          object: nl.object,
          items: null,
          responsible: responsible.trim(),
          startDate: null,
          dueDate: nl.dueDate,
          proceduralPhaseId: null,
          phaseDetail: null,
          comments: null,
          isArchived: false,
        },
      });
      await tx.newBiddingCase.update({
        where: { id: nlId },
        data: { isArchived: true },
      });
      return ata;
    });
    return { ok: true, id: created.id };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Erro ao mover o registro. Tente novamente.",
    };
  }
}

export async function moveContractToNovaLicitacao(contractId: string): Promise<MoveResult> {
  const c = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!c) return { ok: false, status: 404, message: "Contrato não encontrado." };
  if (c.isArchived) {
    return { ok: false, status: 400, message: "Contrato já está arquivado." };
  }

  const dup = await prisma.newBiddingCase.findFirst({
    where: { identifier: c.contractNumber, isArchived: false },
  });
  if (dup) {
    return {
      ok: false,
      status: 409,
      message: `Já existe um registro ativo em Nova licitação com o identificador "${c.contractNumber}".`,
    };
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const nl = await tx.newBiddingCase.create({
        data: {
          identifier: c.contractNumber,
          object: c.object,
          dueDate: c.dueDate,
          updatedTotalValue: null,
          currentSituation: importSituationFromContracts(),
          maxTermMonths: null,
          protocolDeadline: null,
          notes: null,
          blockType: NEW_BIDDING_BLOCK.EXPIRING_CONTRACT,
          isArchived: false,
        },
      });
      await tx.contract.update({
        where: { id: contractId },
        data: { isArchived: true },
      });
      return nl;
    });
    return { ok: true, id: created.id };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Erro ao mover o registro. Tente novamente.",
    };
  }
}

export async function moveAtaToNovaLicitacao(ataId: string): Promise<MoveResult> {
  const a = await prisma.minutesAta.findUnique({ where: { id: ataId } });
  if (!a) return { ok: false, status: 404, message: "Ata não encontrada." };
  if (a.isArchived) {
    return { ok: false, status: 400, message: "Ata já está arquivada." };
  }

  const dup = await prisma.newBiddingCase.findFirst({
    where: { identifier: a.arpNumber, isArchived: false },
  });
  if (dup) {
    return {
      ok: false,
      status: 409,
      message: `Já existe um registro ativo em Nova licitação com o identificador "${a.arpNumber}".`,
    };
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const nl = await tx.newBiddingCase.create({
        data: {
          identifier: a.arpNumber,
          object: a.object,
          dueDate: a.dueDate,
          updatedTotalValue: null,
          currentSituation: importSituationFromAtas(),
          maxTermMonths: null,
          protocolDeadline: null,
          notes: null,
          blockType: NEW_BIDDING_BLOCK.CONTRACT_OR_ARP,
          isArchived: false,
        },
      });
      await tx.minutesAta.update({
        where: { id: ataId },
        data: { isArchived: true },
      });
      return nl;
    });
    return { ok: true, id: created.id };
  } catch {
    return {
      ok: false,
      status: 500,
      message: "Erro ao mover o registro. Tente novamente.",
    };
  }
}
