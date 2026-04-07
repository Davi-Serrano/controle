"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useEditMode } from "@/components/use-edit-mode";
import { NEW_BIDDING_BLOCK } from "@/lib/enums";

export type NewBiddingJson = {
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
  [NEW_BIDDING_BLOCK.EXPIRING_CONTRACT]: "Contratos expirando / nova contratação",
  [NEW_BIDDING_BLOCK.CONTRACT_OR_ARP]: "Contrato / ARP",
};

export function NewBiddingDetail({ initial }: { initial: NewBiddingJson }) {
  const router = useRouter();
  const { edit, loaded } = useEditMode();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    identifier: initial.identifier,
    object: initial.object,
    dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : "",
    updatedTotalValue:
      initial.updatedTotalValue != null ? String(initial.updatedTotalValue) : "",
    currentSituation: initial.currentSituation,
    maxTermMonths:
      initial.maxTermMonths != null ? String(initial.maxTermMonths) : "",
    protocolDeadline: initial.protocolDeadline
      ? initial.protocolDeadline.slice(0, 10)
      : "",
    notes: initial.notes ?? "",
    blockType: initial.blockType,
  });

  const disabled = !loaded || !edit;

  const payload = useMemo(() => {
    const iso = (d: string) =>
      d ? new Date(d + "T12:00:00").toISOString() : null;
    const num = (s: string) => {
      const n = parseFloat(s.replace(",", "."));
      return s.trim() === "" || Number.isNaN(n) ? null : n;
    };
    const int = (s: string) => {
      const n = parseInt(s, 10);
      return s.trim() === "" || Number.isNaN(n) ? null : n;
    };
    return {
      identifier: form.identifier,
      object: form.object,
      dueDate: iso(form.dueDate),
      updatedTotalValue: num(form.updatedTotalValue),
      currentSituation: form.currentSituation,
      maxTermMonths: int(form.maxTermMonths),
      protocolDeadline: iso(form.protocolDeadline),
      notes: form.notes || null,
      blockType: form.blockType as "EXPIRING_CONTRACT" | "CONTRACT_OR_ARP",
    };
  }, [form]);

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/nova-licitacao/${initial.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError((j as { error?: string }).error ?? "Erro ao salvar.");
      setSaving(false);
      return;
    }
    router.refresh();
    setSaving(false);
  }

  async function archive() {
    if (!confirm("Arquivar este registro?")) return;
    const res = await fetch(`/api/nova-licitacao/${initial.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Não foi possível arquivar.");
      return;
    }
    router.push("/nova-licitacao");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/nova-licitacao"
          className="text-sm text-[var(--accent)] hover:underline"
        >
          ← Voltar à lista
        </Link>
        {loaded && edit && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
            <button
              type="button"
              onClick={archive}
              className="rounded border border-red-300 px-4 py-2 text-sm text-red-800 hover:bg-red-50"
            >
              Arquivar
            </button>
          </div>
        )}
      </div>

      <p className="text-sm text-slate-600">
        Bloco: <strong>{blockLabel[initial.blockType] ?? initial.blockType}</strong>
      </p>
      <h1 className="text-2xl font-semibold text-slate-900">Nova licitação</h1>
      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Contrato / identificador</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.identifier}
            onChange={(e) =>
              setForm((f) => ({ ...f, identifier: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Objeto</span>
          <textarea
            className="min-h-[72px] w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.object}
            onChange={(e) => setForm((f) => ({ ...f, object: e.target.value }))}
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Vencimento</span>
          <input
            type="date"
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.dueDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, dueDate: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Valor total atualizado (R$)</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.updatedTotalValue}
            onChange={(e) =>
              setForm((f) => ({ ...f, updatedTotalValue: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Situação atual</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.currentSituation}
            onChange={(e) =>
              setForm((f) => ({ ...f, currentSituation: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Prazo máximo (meses)</span>
          <input
            type="number"
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.maxTermMonths}
            onChange={(e) =>
              setForm((f) => ({ ...f, maxTermMonths: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">
            Prazo para protocolo da solicitação de aquisição
          </span>
          <input
            type="date"
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.protocolDeadline}
            onChange={(e) =>
              setForm((f) => ({ ...f, protocolDeadline: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Observações</span>
          <textarea
            className="min-h-[96px] w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            disabled={disabled}
          />
        </label>
        {loaded && edit && (
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Bloco</span>
            <select
              className="w-full rounded border border-slate-300 px-2 py-1.5"
              value={form.blockType}
              onChange={(e) =>
                setForm((f) => ({ ...f, blockType: e.target.value }))
              }
            >
              <option value={NEW_BIDDING_BLOCK.EXPIRING_CONTRACT}>
                Contratos expirando
              </option>
              <option value={NEW_BIDDING_BLOCK.CONTRACT_OR_ARP}>
                Contrato / ARP
              </option>
            </select>
          </label>
        )}
        {initial.isArchived && (
          <p className="text-sm font-medium text-amber-800">Registro arquivado.</p>
        )}
      </div>
    </div>
  );
}
