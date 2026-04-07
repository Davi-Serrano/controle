"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatDateBR } from "@/lib/labels";
import { useEditMode } from "@/components/use-edit-mode";
import { ObjectItemsTooltip } from "@/components/object-items-tooltip";
import { PriorityBadge } from "@/components/priority-badge";
import type { ComputedPriority } from "@/lib/priority";

type Phase = { id: string; name: string };
type Row = {
  id: string;
  contractNumber: string;
  object: string;
  items: string | null;
  responsible: string;
  startDate: string | null;
  dueDate: string | null;
  proceduralPhase: Phase | null;
  phaseDetail: string | null;
  comments: string | null;
  isArchived: boolean;
  computedPriority: ComputedPriority;
  daysRemaining: number | null;
};

export function ContractsList() {
  const { edit, loaded } = useEditMode();
  const [phases, setPhases] = useState<Phase[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [responsible, setResponsible] = useState("");
  const [proceduralPhaseId, setProceduralPhaseId] = useState("");
  const [priority, setPriority] = useState("");
  const [dueFrom, setDueFrom] = useState("");
  const [dueTo, setDueTo] = useState("");
  const [sort, setSort] = useState("dueDate_asc");
  const [archived, setArchived] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (responsible.trim()) p.set("responsible", responsible.trim());
    if (proceduralPhaseId) p.set("proceduralPhaseId", proceduralPhaseId);
    if (priority) p.set("priority", priority);
    if (dueFrom) p.set("dueFrom", new Date(dueFrom + "T00:00:00").toISOString());
    if (dueTo) p.set("dueTo", new Date(dueTo + "T23:59:59.999").toISOString());
    if (sort) p.set("sort", sort);
    if (archived) p.set("archived", "1");

    const res = await fetch(`/api/contracts?${p.toString()}`);
    const data = (await res.json()) as Row[];
    setRows(data);
    setLoading(false);
  }, [q, responsible, proceduralPhaseId, priority, dueFrom, dueTo, sort, archived]);

  useEffect(() => {
    fetch("/api/phases")
      .then((r) => r.json())
      .then(setPhases);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Contratos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhamento de processos prorrogáveis de contratos. Prioridade por
            dias até o vencimento (configurável). Com itens cadastrados na edição,
            passe o mouse sobre o <strong>objeto</strong> para visualizá-los.
          </p>
        </div>
        {loaded && edit && (
          <Link
            href="/contratos/novo"
            className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
          >
            Novo contrato
          </Link>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Busca (nº, objeto, resp.)</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
              placeholder="Pesquisar..."
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Responsável</span>
            <input
              value={responsible}
              onChange={(e) => setResponsible(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Fase procedimental</span>
            <select
              value={proceduralPhaseId}
              onChange={(e) => setProceduralPhaseId(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            >
              <option value="">Todas</option>
              {phases.map((ph) => (
                <option key={ph.id} value={ph.id}>
                  {ph.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Prioridade (calculada)</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            >
              <option value="">Todas</option>
              <option value="ALTA">Alta</option>
              <option value="MEDIA">Média</option>
              <option value="BAIXA">Baixa</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Vencimento de</span>
            <input
              type="date"
              value={dueFrom}
              onChange={(e) => setDueFrom(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Vencimento até</span>
            <input
              type="date"
              value={dueTo}
              onChange={(e) => setDueTo(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Ordenar</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            >
              <option value="dueDate_asc">Vencimento ↑</option>
              <option value="dueDate_desc">Vencimento ↓</option>
              <option value="contractNumber_asc">Contrato A–Z</option>
              <option value="responsible_asc">Responsável A–Z</option>
            </select>
          </label>
          <label className="flex items-end gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={archived}
              onChange={(e) => setArchived(e.target.checked)}
            />
            <span className="text-slate-600">Somente arquivados</span>
          </label>
        </div>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => load()}
            className="rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm hover:bg-slate-100"
          >
            Atualizar lista
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-3 py-2 font-medium">Contrato</th>
              <th className="px-3 py-2 font-medium">Objeto</th>
              <th className="px-3 py-2 font-medium">Resp.</th>
              <th className="px-3 py-2 font-medium">Prioridade</th>
              <th className="px-3 py-2 font-medium">Início</th>
              <th className="px-3 py-2 font-medium">Venc.</th>
              <th className="px-3 py-2 font-medium">Dias</th>
              <th className="px-3 py-2 font-medium">Fase proc.</th>
              <th className="px-3 py-2 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
                  Carregando...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-slate-500">
                  Nenhum registro.
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const due = r.dueDate ? new Date(r.dueDate) : null;
                return (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                    <td className="max-w-[10rem] truncate px-3 py-2 font-medium text-slate-900">
                      <Link
                        href={`/contratos/${r.id}`}
                        className="text-[var(--accent)] hover:underline"
                      >
                        {r.contractNumber}
                      </Link>
                    </td>
                    <td className="max-w-[14rem] px-3 py-2 text-slate-700">
                      <ObjectItemsTooltip
                        object={r.object}
                        items={r.items}
                        triggerClassName="block max-w-full truncate align-top"
                      />
                    </td>
                    <td className="max-w-[8rem] truncate px-3 py-2 text-slate-600">
                      {r.responsible}
                    </td>
                    <td className="px-3 py-2">
                      <PriorityBadge level={r.computedPriority} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">
                      {formatDateBR(r.startDate ? new Date(r.startDate) : null)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">
                      {formatDateBR(due)}
                    </td>
                    <td className="px-3 py-2 tabular-nums text-slate-700">
                      {r.daysRemaining == null ? "—" : r.daysRemaining}
                    </td>
                    <td className="max-w-[12rem] truncate px-3 py-2 text-slate-600">
                      {r.proceduralPhase?.name ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <Link
                        href={`/contratos/${r.id}`}
                        className="text-xs text-[var(--accent)] hover:underline"
                      >
                        Abrir
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
