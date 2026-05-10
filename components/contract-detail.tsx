"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useEditMode } from "@/components/use-edit-mode";
import { PriorityBadge } from "@/components/priority-badge";
import {
  computePriority,
  daysRemaining,
  type ComputedPriority,
} from "@/lib/priority";
import type { PriorityLimits } from "@/lib/priority";

type Phase = { id: string; name: string };

export type ContractJson = {
  id: string;
  contractNumber: string;
  object: string;
  items: string | null;
  responsible: string;
  startDate: string | null;
  dueDate: string | null;
  proceduralPhaseId: string | null;
  proceduralPhase: Phase | null;
  phaseDetail: string | null;
  comments: string | null;
  isArchived: boolean;
  computedPriority: ComputedPriority;
  daysRemaining: number | null;
};

export function ContractDetail({
  initial,
  phases,
  showMoveBanner,
}: {
  initial: ContractJson;
  phases: Phase[];
  showMoveBanner?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { edit, loaded } = useEditMode();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moveSuccess, setMoveSuccess] = useState(false);
  const [moveLoading, setMoveLoading] = useState(false);
  const [limits, setLimits] = useState<PriorityLimits | null>(null);

  const [form, setForm] = useState({
    contractNumber: initial.contractNumber,
    object: initial.object,
    items: initial.items ?? "",
    responsible: initial.responsible,
    startDate: initial.startDate ? initial.startDate.slice(0, 10) : "",
    dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : "",
    proceduralPhaseId: initial.proceduralPhaseId ?? "",
    phaseDetail: initial.phaseDetail ?? "",
    comments: initial.comments ?? "",
  });

  useEffect(() => {
    fetch("/api/priority-settings")
      .then((r) => r.json())
      .then((d: PriorityLimits) => setLimits(d))
      .catch(() => setLimits(null));
  }, []);

  useEffect(() => {
    if (showMoveBanner) {
      setMoveSuccess(true);
      router.replace(pathname, { scroll: false });
    }
  }, [showMoveBanner, pathname, router]);

  const previewDue = useMemo(() => {
    if (!form.dueDate) return null;
    const d = new Date(form.dueDate + "T12:00:00");
    return Number.isNaN(d.getTime()) ? null : d;
  }, [form.dueDate]);

  const livePriority = useMemo(() => {
    if (!limits) return initial.computedPriority;
    return computePriority(previewDue, limits);
  }, [limits, previewDue, initial.computedPriority]);

  const liveDays = useMemo(() => {
    if (!limits) return initial.daysRemaining;
    return daysRemaining(previewDue);
  }, [limits, previewDue, initial.daysRemaining]);

  const disabled = !loaded || !edit;

  const payload = useMemo(() => {
    const iso = (d: string) =>
      d ? new Date(d + "T12:00:00").toISOString() : null;
    return {
      contractNumber: form.contractNumber,
      object: form.object,
      items: form.items.trim() ? form.items : null,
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
    const res = await fetch(`/api/contracts/${initial.id}`, {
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
    if (!confirm("Arquivar este contrato?")) return;
    const res = await fetch(`/api/contracts/${initial.id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Não foi possível arquivar.");
      return;
    }
    router.push("/contratos");
    router.refresh();
  }

  async function unarchive() {
    if (!confirm("Desarquivar este contrato? Ele voltará às listagens ativas."))
      return;
    setError(null);
    const res = await fetch(`/api/contracts/${initial.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: false }),
    });
    if (!res.ok) {
      setError("Não foi possível desarquivar.");
      return;
    }
    router.refresh();
  }

  async function sendToNovaLicitacao() {
    if (
      !confirm(
        "O contrato será arquivado e um novo registro será criado em Nova licitação (tipo Contrato expirando). Deseja continuar?",
      )
    ) {
      return;
    }
    setMoveLoading(true);
    setError(null);
    const res = await fetch("/api/move/contract-to-nova-licitacao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: initial.id }),
    });
    const j = await res.json().catch(() => ({}));
    setMoveLoading(false);
    if (!res.ok) {
      setError((j as { error?: string }).error ?? "Não foi possível mover.");
      return;
    }
    const newId = (j as { id?: string }).id;
    if (newId) {
      router.push(`/nova-licitacao/${newId}?movido=1`);
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/contratos" className="text-sm text-[var(--accent)] hover:underline">
          ← Voltar à lista
        </Link>
        {loaded && edit && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
            {!initial.isArchived && (
              <button
                type="button"
                onClick={sendToNovaLicitacao}
                disabled={moveLoading}
                className="rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                {moveLoading ? "Movendo..." : "Enviar para Nova licitação"}
              </button>
            )}
            {initial.isArchived ? (
              <button
                type="button"
                onClick={unarchive}
                className="rounded border border-emerald-600 px-4 py-2 text-sm text-emerald-900 hover:bg-emerald-50"
              >
                Desarquivar
              </button>
            ) : (
              <button
                type="button"
                onClick={archive}
                className="rounded border border-red-300 px-4 py-2 text-sm text-red-800 hover:bg-red-50"
              >
                Arquivar
              </button>
            )}
          </div>
        )}
      </div>

      <h1 className="text-2xl font-semibold text-slate-900">Contrato</h1>
      {moveSuccess && (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Registro criado em Nova licitação com sucesso. O contrato de origem foi
          arquivado.
        </p>
      )}
      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <span className="text-slate-600">Prioridade (automática):</span>
        <PriorityBadge level={livePriority} />
        <span className="text-slate-600">
          Dias restantes:{" "}
          <strong className="tabular-nums text-slate-900">
            {liveDays == null ? "—" : liveDays}
          </strong>
        </span>
      </div>

      <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <Field label="Contrato (nº / lei)">
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.contractNumber}
            onChange={(e) =>
              setForm((f) => ({ ...f, contractNumber: e.target.value }))
            }
            disabled={disabled}
          />
        </Field>
        <Field label="Objeto">
          <textarea
            className="min-h-[72px] w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.object}
            onChange={(e) => setForm((f) => ({ ...f, object: e.target.value }))}
            disabled={disabled}
          />
        </Field>
        {loaded && edit && (
          <Field label="Itens">
            <textarea
              className="min-h-[88px] w-full rounded border border-slate-300 px-2 py-1.5"
              value={form.items}
              onChange={(e) => setForm((f) => ({ ...f, items: e.target.value }))}
              placeholder="Lista de itens (visível no relatório ao passar o mouse sobre o objeto)"
            />
          </Field>
        )}
        <Field label="Responsável">
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.responsible}
            onChange={(e) =>
              setForm((f) => ({ ...f, responsible: e.target.value }))
            }
            disabled={disabled}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Data de início">
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
              value={form.startDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, startDate: e.target.value }))
              }
              disabled={disabled}
            />
          </Field>
          <Field label="Data de vencimento">
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
              value={form.dueDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, dueDate: e.target.value }))
              }
              disabled={disabled}
            />
          </Field>
        </div>
        <Field label="Fase procedimental">
          <select
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.proceduralPhaseId}
            onChange={(e) =>
              setForm((f) => ({ ...f, proceduralPhaseId: e.target.value }))
            }
            disabled={disabled}
          >
            <option value="">—</option>
            {phases.map((ph) => (
              <option key={ph.id} value={ph.id}>
                {ph.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Fase (detalhe)">
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.phaseDetail}
            onChange={(e) =>
              setForm((f) => ({ ...f, phaseDetail: e.target.value }))
            }
            disabled={disabled}
          />
        </Field>
        <Field label="Comentários">
          <textarea
            className="min-h-[96px] w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.comments}
            onChange={(e) =>
              setForm((f) => ({ ...f, comments: e.target.value }))
            }
            disabled={disabled}
          />
        </Field>
        {initial.isArchived && (
          <p className="text-sm font-medium text-amber-800">Registro arquivado.</p>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-slate-600">{label}</span>
      {children}
    </label>
  );
}
