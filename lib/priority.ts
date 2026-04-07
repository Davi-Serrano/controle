import { differenceInCalendarDays, startOfDay } from "date-fns";

export type ComputedPriority = "ALTA" | "MEDIA" | "BAIXA";

/** Faixas configuráveis (dias restantes até o vencimento). */
export type PriorityLimits = {
  /** ALTA se dias restantes < altaAteDias (ex.: menos de 90 dias). */
  altaAteDias: number;
  /** MÉDIA se mediaDeDias <= dias <= mediaAteDias. */
  mediaDeDias: number;
  mediaAteDias: number;
  /** BAIXA se dias > baixaAcimaDias; sem data → BAIXA; entre média e este limite → BAIXA. */
  baixaAcimaDias: number;
};

/** Dias restantes até o vencimento (calendário). Negativo = atrasado. Sem data = null. */
export function daysRemaining(
  dueDate: Date | null | undefined,
  now = new Date(),
): number | null {
  if (!dueDate) return null;
  return differenceInCalendarDays(startOfDay(dueDate), startOfDay(now));
}

/**
 * Alta / Média / Baixa conforme faixas configuradas.
 * Padrão inicial típico: Alta < 90; Média 90–120; Baixa acima de 180 (e faixa intermediária em BAIXA).
 */
export function computePriority(
  dueDate: Date | null | undefined,
  limits: PriorityLimits,
): ComputedPriority {
  const d = daysRemaining(dueDate);
  if (d === null) return "BAIXA";
  if (d < limits.altaAteDias) return "ALTA";
  if (d >= limits.mediaDeDias && d <= limits.mediaAteDias) return "MEDIA";
  if (d > limits.baixaAcimaDias) return "BAIXA";
  return "BAIXA";
}

export function labelComputedPriority(p: ComputedPriority): string {
  const m: Record<ComputedPriority, string> = {
    ALTA: "Alta",
    MEDIA: "Média",
    BAIXA: "Baixa",
  };
  return m[p];
}

export function validatePriorityLimits(l: PriorityLimits): string | null {
  if (
    l.altaAteDias < 0 ||
    l.mediaDeDias < 0 ||
    l.mediaAteDias < 0 ||
    l.baixaAcimaDias < 0
  ) {
    return "Os valores em dias não podem ser negativos.";
  }
  if (l.altaAteDias > l.mediaDeDias) {
    return "O limite de Alta deve ser menor ou igual ao início da faixa Média.";
  }
  if (l.mediaDeDias > l.mediaAteDias) {
    return "Na Média, o valor inicial não pode ser maior que o final.";
  }
  if (l.mediaAteDias > l.baixaAcimaDias) {
    return "O fim da faixa Média não pode ser maior que o limite de Baixa.";
  }
  return null;
}
