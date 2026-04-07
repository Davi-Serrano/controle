import type { ComputedPriority } from "@/lib/priority";

const label: Record<ComputedPriority, string> = {
  ALTA: "Alta",
  MEDIA: "Média",
  BAIXA: "Baixa",
};

/** Alta = vermelho | Média = verde | Baixa = cinza-azulado — texto branco em negrito */
const cls: Record<ComputedPriority, string> = {
  ALTA: "bg-red-600 text-white font-bold",
  MEDIA: "bg-emerald-600 text-white font-bold",
  BAIXA: "bg-slate-500 text-white font-bold",
};

export function PriorityBadge({
  level,
  className = "",
}: {
  level: ComputedPriority;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex min-w-[5.5rem] justify-center rounded px-2 py-1 text-xs uppercase tracking-wide ${cls[level]} ${className}`}
    >
      {label[level]}
    </span>
  );
}
