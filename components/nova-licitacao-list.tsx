"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatDateBR } from "@/lib/labels";
import { NEW_BIDDING_BLOCK } from "@/lib/enums";
import { useEditMode } from "@/components/use-edit-mode";

type Row = {
  id: string;
  identifier: string;
  object: string;
  dueDate: string | null;
  updatedTotalValue: number | null;
  currentSituation: string;
  maxTermMonths: number | null;
  protocolDeadline: string | null;
  notes: string | null;
  blockType: string;
  isArchived: boolean;
};

const blockLabel: Record<string, string> = {
  [NEW_BIDDING_BLOCK.EXPIRING_CONTRACT]: "Contratos expirando",
  [NEW_BIDDING_BLOCK.CONTRACT_OR_ARP]: "Contrato / ARP (?)",
};

export function NovaLicitacaoList() {
  const { edit, loaded } = useEditMode();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [blockType, setBlockType] = useState("");
  const [situation, setSituation] = useState("");
  const [dueFrom, setDueFrom] = useState("");
  const [dueTo, setDueTo] = useState("");
  const [sort, setSort] = useState("dueDate_asc");
  const [archived, setArchived] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (blockType) p.set("blockType", blockType);
    if (situation.trim()) p.set("situation", situation.trim());
    if (dueFrom) p.set("dueFrom", new Date(dueFrom + "T00:00:00").toISOString());
    if (dueTo) p.set("dueTo", new Date(dueTo + "T23:59:59.999").toISOString());
    if (sort) p.set("sort", sort);
    if (archived) p.set("archived", "1");

    const res = await fetch(`/api/nova-licitacao?${p.toString()}`);
    const data = (await res.json()) as Row[];
    setRows(data);
    setLoading(false);
  }, [q, blockType, situation, dueFrom, dueTo, sort, archived]);

  useEffect(() => {
    load();
  }, [load]);

  const byBlock = (bt: string) => rows.filter((r) => r.blockType === bt);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Nova licitação</h1>
          <p className="mt-1 text-sm text-slate-600">
            Contratos expirando / nova contratação e casos Contrato/ARP (sem fluxo de
            prorrogação).
          </p>
        </div>
        {loaded && edit && (
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/nova-licitacao/novo?bloco=${NEW_BIDDING_BLOCK.EXPIRING_CONTRACT}`}
              className="rounded bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white hover:bg-blue-900"
            >
              Novo (expirando)
            </Link>
            <Link
              href={`/nova-licitacao/novo?bloco=${NEW_BIDDING_BLOCK.CONTRACT_OR_ARP}`}
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Novo (contrato/ARP)
            </Link>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Busca</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Tipo</span>
            <select
              value={blockType}
              onChange={(e) => setBlockType(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
            >
              <option value="">Todos</option>
              <option value={NEW_BIDDING_BLOCK.EXPIRING_CONTRACT}>
                Contratos expirando
              </option>
              <option value={NEW_BIDDING_BLOCK.CONTRACT_OR_ARP}>
                Contrato / ARP
              </option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-slate-600">Situação (contém)</span>
            <input
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              className="rounded border border-slate-300 px-2 py-1.5"
              placeholder="VIGENTE, VENCENDO..."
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
              <option value="identifier_asc">Identificador A–Z</option>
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

      <BlockTable
        title={blockLabel[NEW_BIDDING_BLOCK.EXPIRING_CONTRACT]}
        rows={byBlock(NEW_BIDDING_BLOCK.EXPIRING_CONTRACT)}
        loading={loading}
      />
      <BlockTable
        title={blockLabel[NEW_BIDDING_BLOCK.CONTRACT_OR_ARP]}
        rows={byBlock(NEW_BIDDING_BLOCK.CONTRACT_OR_ARP)}
        loading={loading}
      />
    </div>
  );
}

function BlockTable({
  title,
  rows,
  loading,
}: {
  title: string;
  rows: Row[];
  loading: boolean;
}) {
  return (
    <div>
      <h2 className="mb-2 text-lg font-semibold text-slate-900">{title}</h2>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-3 py-2 font-medium">Identificador</th>
              <th className="px-3 py-2 font-medium">Objeto</th>
              <th className="px-3 py-2 font-medium">Vencimento</th>
              <th className="px-3 py-2 font-medium">Situação</th>
              <th className="px-3 py-2 font-medium">Prazo máx. (meses)</th>
              <th className="px-3 py-2 font-medium">Protocolo sol.</th>
              <th className="px-3 py-2 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                  Carregando...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                  Nenhum registro neste bloco.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="max-w-[10rem] truncate px-3 py-2 font-medium">
                    <Link
                      href={`/nova-licitacao/${r.id}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {r.identifier}
                    </Link>
                  </td>
                  <td className="max-w-[16rem] truncate px-3 py-2 text-slate-700">
                    {r.object}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">
                    {formatDateBR(r.dueDate ? new Date(r.dueDate) : null)}
                  </td>
                  <td className="max-w-[8rem] truncate px-3 py-2 text-slate-600">
                    {r.currentSituation}
                  </td>
                  <td className="px-3 py-2 tabular-nums text-slate-600">
                    {r.maxTermMonths ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">
                    {formatDateBR(
                      r.protocolDeadline ? new Date(r.protocolDeadline) : null,
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Link
                      href={`/nova-licitacao/${r.id}`}
                      className="text-xs text-[var(--accent)] hover:underline"
                    >
                      Abrir
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
