export const NEW_BIDDING_BLOCK = {
  EXPIRING_CONTRACT: "EXPIRING_CONTRACT",
  CONTRACT_OR_ARP: "CONTRACT_OR_ARP",
} as const;
export type NewBiddingBlockType =
  (typeof NEW_BIDDING_BLOCK)[keyof typeof NEW_BIDDING_BLOCK];
