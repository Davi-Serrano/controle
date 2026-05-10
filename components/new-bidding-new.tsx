"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useEditMode } from "@/components/use-edit-mode";
import { NEW_BIDDING_BLOCK, type NewBiddingBlockType } from "@/lib/enums";
import { newBiddingBlockFormLabel } from "@/lib/nova-licitacao-ui";

export function NewBiddingNew() {
  const router = useRouter();
  const sp = useSearchParams();
  const defaultBlock =
    sp.get("bloco") === NEW_BIDDING_BLOCK.CONTRACT_OR_ARP
      ? NEW_BIDDING_BLOCK.CONTRACT_OR_ARP
      : NEW_BIDDING_BLOCK.EXPIRING_CONTRACT;

  const { edit, loaded } = useEditMode();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    identifier: "",
    object: "",
    dueDate: "",
    updatedTotalValue: "",
    currentSituation: "VIGENTE",
    maxTermMonths: "60",
    protocolDeadline: "",
    notes: "",
    blockType: defaultBlock,
  });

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
      blockType: form.blockType as NewBiddingBlockType,
    };
  }, [form]);

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/nova-licitacao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError((j as { error?: string }).error ?? "Erro ao cadastrar.");
      setSaving(false);
      return;
    }
    const created = (await res.json()) as { id: string };
    router.push(`/nova-licitacao/${created.id}`);
    router.refresh();
  }

  if (loaded && !edit) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        Cadastro disponível apenas no{" "}
        <Link href="/editar" className="font-medium underline">
          modo edição
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/nova-licitacao"
        className="text-sm text-[var(--accent)] hover:underline"
      >
        ← Voltar
      </Link>
      <h1 className="text-2xl font-semibold text-slate-900">Novo item — nova licitação</h1>
      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Bloco</span>
          <select
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.blockType}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                blockType: e.target.value as (typeof f)["blockType"],
              }))
            }
          >
            <option value={NEW_BIDDING_BLOCK.EXPIRING_CONTRACT}>
              {newBiddingBlockFormLabel[NEW_BIDDING_BLOCK.EXPIRING_CONTRACT]}
            </option>
            <option value={NEW_BIDDING_BLOCK.CONTRACT_OR_ARP}>
              {newBiddingBlockFormLabel[NEW_BIDDING_BLOCK.CONTRACT_OR_ARP]}
            </option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Contrato / identificador</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.identifier}
            onChange={(e) =>
              setForm((f) => ({ ...f, identifier: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Objeto</span>
          <textarea
            className="min-h-[72px] w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.object}
            onChange={(e) => setForm((f) => ({ ...f, object: e.target.value }))}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Vencimento</span>
          <input
            type="date"
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.dueDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, dueDate: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Valor total atualizado (R$)</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.updatedTotalValue}
            onChange={(e) =>
              setForm((f) => ({ ...f, updatedTotalValue: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Situação atual</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.currentSituation}
            onChange={(e) =>
              setForm((f) => ({ ...f, currentSituation: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Prazo máximo (meses)</span>
          <input
            type="number"
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.maxTermMonths}
            onChange={(e) =>
              setForm((f) => ({ ...f, maxTermMonths: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">
            Prazo para protocolo da solicitação de aquisição
          </span>
          <input
            type="date"
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.protocolDeadline}
            onChange={(e) =>
              setForm((f) => ({ ...f, protocolDeadline: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Observações</span>
          <textarea
            className="min-h-[96px] w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        </label>
      </div>

      <button
        type="button"
        onClick={save}
        disabled={saving || !loaded || !edit}
        className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {saving ? "Salvando..." : "Cadastrar"}
      </button>
    </div>
  );
}
