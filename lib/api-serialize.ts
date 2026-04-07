import type { ComputedPriority } from "@/lib/priority";
import { computePriority, daysRemaining } from "@/lib/priority";
import type { PriorityLimits } from "@/lib/priority";

export function enrichContractLike<T extends { dueDate: Date | null }>(
  row: T,
  limits: PriorityLimits,
) {
  const due = row.dueDate;
  const computedPriority = computePriority(due, limits);
  const daysRem = daysRemaining(due);
  return {
    ...row,
    dueDate: due,
    computedPriority,
    daysRemaining: daysRem,
  };
}

export type WithComputedPriority<T> = T & {
  computedPriority: ComputedPriority;
  daysRemaining: number | null;
};
