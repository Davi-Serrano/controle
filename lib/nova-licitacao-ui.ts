import { NEW_BIDDING_BLOCK, type NewBiddingBlockType } from "@/lib/enums";

/** Ordem das seções na página Nova licitação (valores persistidos em `blockType`). */
export const NEW_BIDDING_BLOCKS_ORDERED: readonly NewBiddingBlockType[] = [
  NEW_BIDDING_BLOCK.EXPIRING_CONTRACT,
  NEW_BIDDING_BLOCK.CONTRACT_OR_ARP,
];

/** Rótulo curto (filtros, links, tabela). */
export const newBiddingBlockShortLabel: Record<NewBiddingBlockType, string> = {
  [NEW_BIDDING_BLOCK.EXPIRING_CONTRACT]: "Contratos expirando",
  [NEW_BIDDING_BLOCK.CONTRACT_OR_ARP]: "ARPs expirando",
};

/** Título de seção numerada na lista (1. …, 2. …). */
export function newBiddingSectionTitle(block: NewBiddingBlockType): string {
  const idx = NEW_BIDDING_BLOCKS_ORDERED.indexOf(block);
  const n = idx >= 0 ? idx + 1 : "?";
  return `${n}. ${newBiddingBlockShortLabel[block]}`;
}

/** Rótulos no select de tipo (cadastro / edição). */
export const newBiddingBlockFormLabel: Record<NewBiddingBlockType, string> = {
  [NEW_BIDDING_BLOCK.EXPIRING_CONTRACT]: "Contrato expirando",
  [NEW_BIDDING_BLOCK.CONTRACT_OR_ARP]: "ARP expirando",
};
