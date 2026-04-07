"use client";

import { useState } from "react";
import { formatDateBR } from "@/lib/labels";
import { ObjectItemsTooltip } from "@/components/object-items-tooltip";
import { PriorityBadge } from "@/components/priority-badge";
import type { ComputedPriority } from "@/lib/priority";
import { labelComputedPriority } from "@/lib/priority";

type Phase = { name: string } | null;

type ContractRow = {
  id: string;
  contractNumber: string;
  object: string;
  items: string | null;
  responsible: string;
  dueDate: string | null;
  proceduralPhase: Phase;
  comments: string | null;
  computedPriority: ComputedPriority;
  daysRemaining: number | null;
};

type AtaRow = {
  id: string;
  arpNumber: string;
  object: string;
  items: string | null;
  responsible: string;
  dueDate: string | null;
  proceduralPhase: Phase;
  comments: string | null;
  computedPriority: ComputedPriority;
  daysRemaining: number | null;
};

type NovoRow = {
  id: string;
  identifier: string;
  object: string;
  dueDate: string | null;
  currentSituation: string;
  maxTermMonths: number | null;
  protocolDeadline: string | null;
  notes: string | null;
  blockType: string;
};

export function RelatorioGerencial({
  contracts,
  atas,
  novos,
}: {
  contracts: ContractRow[];
  atas: AtaRow[];
  novos: NovoRow[];
}) {
  const [incluirContratos, setIncluirContratos] = useState(true);
  const [incluirAtas, setIncluirAtas] = useState(true);
  const [incluirNova, setIncluirNova] = useState(true);

  const title = "Relatório gerencial — Contratos, atas e nova licitação";
  const generated = new Date().toLocaleString("pt-BR");

  function escapeCsv(c: string) {
    if (/[",\n]/.test(c)) return `"${c.replace(/"/g, '""')}"`;
    return c;
  }

  function downloadCsv() {
    const lines: string[] = [];
    lines.push(
      [
        "Seção",
        "Identificador",
        "Objeto",
        "Itens",
        "Responsável",
        "Prioridade",
        "Dias restantes",
        "Vencimento",
        "Fase / Situação",
        "Observações",
      ]
        .map(escapeCsv)
        .join(","),
    );

    if (incluirContratos) for (const c of contracts) {
      lines.push(
        [
          "Contrato",
          c.contractNumber,
          c.object,
          (c.items ?? "").replace(/\s+/g, " "),
          c.responsible,
          labelComputedPriority(c.computedPriority),
          c.daysRemaining == null ? "" : String(c.daysRemaining),
          formatDateBR(c.dueDate ? new Date(c.dueDate) : null),
          c.proceduralPhase?.name ?? "",
          (c.comments ?? "").replace(/\s+/g, " "),
        ]
          .map(escapeCsv)
          .join(","),
      );
    }
    if (incluirAtas) for (const a of atas) {
      lines.push(
        [
          "Ata ARP",
          a.arpNumber,
          a.object,
          (a.items ?? "").replace(/\s+/g, " "),
          a.responsible,
          labelComputedPriority(a.computedPriority),
          a.daysRemaining == null ? "" : String(a.daysRemaining),
          formatDateBR(a.dueDate ? new Date(a.dueDate) : null),
          a.proceduralPhase?.name ?? "",
          (a.comments ?? "").replace(/\s+/g, " "),
        ]
          .map(escapeCsv)
          .join(","),
      );
    }
    if (incluirNova) for (const n of novos) {
      lines.push(
        [
          "Nova licitação",
          n.identifier,
          n.object,
          "",
          "",
          "",
          "",
          formatDateBR(n.dueDate ? new Date(n.dueDate) : null),
          n.currentSituation,
          (n.notes ?? "").replace(/\s+/g, " "),
        ]
          .map(escapeCsv)
          .join(","),
      );
    }

    const blob = new Blob(["\ufeff" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-gerencial-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  let sec = 0;
  const nContratos = incluirContratos ? ++sec : null;
  const nAtas = incluirAtas ? ++sec : null;
  const nNova = incluirNova ? ++sec : null;
  const nenhumTipo =
    !incluirContratos && !incluirAtas && !incluirNova;

  return (
    <div className="space-y-8">
      <div className="no-print space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Relatórios</h1>
            <p className="mt-1 text-sm text-slate-600">
              Síntese para apresentação — prioridades calculadas por dias até o
              vencimento. Em contratos e atas, passe o mouse sobre a coluna{" "}
              <strong>Objeto</strong> para ver os <strong>itens</strong> cadastrados
              na edição. Imprimir ou exportar CSV.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Imprimir
            </button>
            <button
              type="button"
              onClick={downloadCsv}
              className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
            >
              Exportar CSV
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
          <span className="font-medium text-slate-700">Incluir no relatório:</span>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="rounded border-slate-300"
              checked={incluirContratos}
              onChange={(e) => setIncluirContratos(e.target.checked)}
            />
            Contratos
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="rounded border-slate-300"
              checked={incluirAtas}
              onChange={(e) => setIncluirAtas(e.target.checked)}
            />
            Atas
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="rounded border-slate-300"
              checked={incluirNova}
              onChange={(e) => setIncluirNova(e.target.checked)}
            />
            Nova licitação
          </label>
        </div>
      </div>

      <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none">
        <header className="border-b border-slate-200 pb-4">
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">Gerado em {generated}</p>
        </header>

        {nenhumTipo ? (
          <p className="mt-6 text-sm text-amber-800">
            Marque ao menos um tipo acima para exibir dados e exportar.
          </p>
        ) : null}

        {incluirContratos ? (
          <section className="mt-6">
            <h3 className="text-lg font-semibold text-slate-900">
              {nContratos}. Contratos (prorrogação)
            </h3>
            <p className="mb-3 text-sm text-slate-600">
              Total: {contracts.length} registro(s) ativo(s)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-2">Contrato</th>
                    <th className="py-2 pr-2">Objeto</th>
                    <th className="py-2 pr-2">Resp.</th>
                    <th className="py-2 pr-2">Prioridade</th>
                    <th className="py-2 pr-2">Dias</th>
                    <th className="py-2 pr-2">Venc.</th>
                    <th className="py-2">Fase proc.</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100">
                      <td className="max-w-[10rem] py-2 pr-2 align-top text-slate-900">
                        {c.contractNumber}
                      </td>
                      <td className="max-w-[14rem] py-2 pr-2 align-top">
                        <ObjectItemsTooltip object={c.object} items={c.items} />
                      </td>
                      <td className="max-w-[8rem] py-2 pr-2 align-top text-slate-600">
                        {c.responsible}
                      </td>
                      <td className="py-2 pr-2 align-top">
                        <PriorityBadge level={c.computedPriority} />
                      </td>
                      <td className="py-2 pr-2 align-top tabular-nums text-slate-700">
                        {c.daysRemaining == null ? "—" : c.daysRemaining}
                      </td>
                      <td className="whitespace-nowrap py-2 pr-2 align-top tabular-nums">
                        {formatDateBR(c.dueDate ? new Date(c.dueDate) : null)}
                      </td>
                      <td className="max-w-[12rem] py-2 align-top text-slate-600">
                        {c.proceduralPhase?.name ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {incluirAtas ? (
          <section className="mt-8">
            <h3 className="text-lg font-semibold text-slate-900">
              {nAtas}. Atas de registro de preços
            </h3>
            <p className="mb-3 text-sm text-slate-600">
              Total: {atas.length} registro(s) ativo(s)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-2">ARP</th>
                    <th className="py-2 pr-2">Objeto</th>
                    <th className="py-2 pr-2">Resp.</th>
                    <th className="py-2 pr-2">Prioridade</th>
                    <th className="py-2 pr-2">Dias</th>
                    <th className="py-2 pr-2">Venc.</th>
                    <th className="py-2">Fase proc.</th>
                  </tr>
                </thead>
                <tbody>
                  {atas.map((a) => (
                    <tr key={a.id} className="border-b border-slate-100">
                      <td className="max-w-[10rem] py-2 pr-2 align-top font-medium text-slate-900">
                        {a.arpNumber}
                      </td>
                      <td className="max-w-[14rem] py-2 pr-2 align-top">
                        <ObjectItemsTooltip object={a.object} items={a.items} />
                      </td>
                      <td className="max-w-[8rem] py-2 pr-2 align-top text-slate-600">
                        {a.responsible}
                      </td>
                      <td className="py-2 pr-2 align-top">
                        <PriorityBadge level={a.computedPriority} />
                      </td>
                      <td className="py-2 pr-2 align-top tabular-nums text-slate-700">
                        {a.daysRemaining == null ? "—" : a.daysRemaining}
                      </td>
                      <td className="whitespace-nowrap py-2 pr-2 align-top tabular-nums">
                        {formatDateBR(a.dueDate ? new Date(a.dueDate) : null)}
                      </td>
                      <td className="max-w-[12rem] py-2 align-top text-slate-600">
                        {a.proceduralPhase?.name ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {incluirNova ? (
          <section className="mt-8">
            <h3 className="text-lg font-semibold text-slate-900">
              {nNova}. Nova licitação / expiração
            </h3>
            <p className="mb-3 text-sm text-slate-600">
              Total: {novos.length} registro(s) ativo(s)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-2">Identificador</th>
                    <th className="py-2 pr-2">Objeto</th>
                    <th className="py-2 pr-2">Venc.</th>
                    <th className="py-2 pr-2">Situação</th>
                    <th className="py-2">Protocolo</th>
                  </tr>
                </thead>
                <tbody>
                  {novos.map((n) => (
                    <tr key={n.id} className="border-b border-slate-100">
                      <td className="max-w-[10rem] py-2 pr-2 align-top font-medium text-slate-900">
                        {n.identifier}
                      </td>
                      <td className="max-w-[14rem] py-2 pr-2 align-top text-slate-700">
                        {n.object}
                      </td>
                      <td className="whitespace-nowrap py-2 pr-2 align-top tabular-nums">
                        {formatDateBR(n.dueDate ? new Date(n.dueDate) : null)}
                      </td>
                      <td className="py-2 pr-2 align-top text-slate-600">
                        {n.currentSituation}
                      </td>
                      <td className="whitespace-nowrap py-2 align-top tabular-nums text-slate-600">
                        {formatDateBR(
                          n.protocolDeadline
                            ? new Date(n.protocolDeadline)
                            : null,
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}
