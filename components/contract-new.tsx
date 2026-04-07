"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useEditMode } from "@/components/use-edit-mode";
import { PriorityBadge } from "@/components/priority-badge";
import {
  computePriority,
  daysRemaining,
} from "@/lib/priority";
import type { PriorityLimits } from "@/lib/priority";

type Phase = { id: string; name: string };

export function ContractNew({ phases }: { phases: Phase[] }) {
  const router = useRouter();
  const { edit, loaded } = useEditMode();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limits, setLimits] = useState<PriorityLimits | null>(null);

  const [form, setForm] = useState({
    contractNumber: "",
    object: "",
    responsible: "",
    startDate: "",
    dueDate: "",
    proceduralPhaseId: "",
    phaseDetail: "",
    comments: "",
  });

  useEffect(() => {
    fetch("/api/priority-settings")
      .then((r) => r.json())
      .then((d: PriorityLimits) => setLimits(d))
      .catch(() => setLimits(null));
  }, []);

  const previewDue = useMemo(() => {
    if (!form.dueDate) return null;
    const d = new Date(form.dueDate + "T12:00:00");
    return Number.isNaN(d.getTime()) ? null : d;
  }, [form.dueDate]);

  const livePriority = useMemo(() => {
    if (!limits) return "BAIXA" as const;
    return computePriority(previewDue, limits);
  }, [limits, previewDue]);

  const liveDays = useMemo(() => daysRemaining(previewDue), [previewDue]);

  const payload = useMemo(() => {
    const iso = (d: string) =>
      d ? new Date(d + "T12:00:00").toISOString() : null;
    return {
      contractNumber: form.contractNumber,
      object: form.object,
      responsible: form.responsible,
      startDate: iso(form.startDate),
      dueDate: iso(form.dueDate),
      proceduralPhaseId: form.proceduralPhaseId || null,
      phaseDetail: form.phaseDetail || null,
      comments: form.comments || null,
    };
  }, [form]);

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/contracts", {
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
    router.push(`/contratos/${created.id}`);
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
      <Link href="/contratos" className="text-sm text-[var(--accent)] hover:underline">
        ← Voltar
      </Link>
      <h1 className="text-2xl font-semibold text-slate-900">Novo contrato</h1>
      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <span className="text-slate-600">Prioridade prevista:</span>
        <PriorityBadge level={livePriority} />
        <span className="text-slate-600">
          Dias restantes:{" "}
          <strong className="tabular-nums text-slate-900">
            {liveDays == null ? "—" : liveDays}
          </strong>
        </span>
      </div>

      <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Contrato</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.contractNumber}
            onChange={(e) =>
              setForm((f) => ({ ...f, contractNumber: e.target.value }))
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
          <span className="mb-1 block text-slate-600">Responsável</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.responsible}
            onChange={(e) =>
              setForm((f) => ({ ...f, responsible: e.target.value }))
            }
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Início</span>
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-2 py-1.5"
              value={form.startDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, startDate: e.target.value }))
              }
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
        </div>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Fase procedimental</span>
          <select
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.proceduralPhaseId}
            onChange={(e) =>
              setForm((f) => ({ ...f, proceduralPhaseId: e.target.value }))
            }
          >
            <option value="">—</option>
            {phases.map((ph) => (
              <option key={ph.id} value={ph.id}>
                {ph.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Fase (detalhe)</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.phaseDetail}
            onChange={(e) =>
              setForm((f) => ({ ...f, phaseDetail: e.target.value }))
            }
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Comentários</span>
          <textarea
            className="min-h-[96px] w-full rounded border border-slate-300 px-2 py-1.5"
            value={form.comments}
            onChange={(e) =>
              setForm((f) => ({ ...f, comments: e.target.value }))
            }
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
