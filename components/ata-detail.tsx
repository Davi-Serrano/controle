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

export type AtaJson = {
  id: string;
  arpNumber: string;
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

export function AtaDetail({
  initial,
  phases,
  showMoveBanner,
}: {
  initial: AtaJson;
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
    arpNumber: initial.arpNumber,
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
      arpNumber: form.arpNumber,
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
    const res = await fetch(`/api/atas/${initial.id}`, {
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
    if (!confirm("Arquivar esta ata?")) return;
    const res = await fetch(`/api/atas/${initial.id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Não foi possível arquivar.");
      return;
    }
    router.push("/atas");
    router.refresh();
  }

  async function unarchive() {
    if (!confirm("Desarquivar esta ata? Ela voltará às listagens ativas."))
      return;
    setError(null);
    const res = await fetch(`/api/atas/${initial.id}`, {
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
        "A ata será arquivada e um novo registro será criado em Nova licitação (tipo ARP expirando). Deseja continuar?",
      )
    ) {
      return;
    }
    setMoveLoading(true);
    setError(null);
    const res = await fetch("/api/move/ata-to-nova-licitacao", {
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
        <Link href="/atas" className="text-sm text-[var(--accent)] hover:underline">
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

      <h1 className="text-2xl font-semibold text-slate-900">Ata de registro de preços</h1>
      {moveSuccess && (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Registro criado em Nova licitação com sucesso. A ata de origem foi arquivada.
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
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">ARP Nº</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.arpNumber}
            onChange={(e) =>
              setForm((f) => ({ ...f, arpNumber: e.target.value }))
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
        {loaded && edit && (
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Itens</span>
            <textarea
              className="min-h-[88px] w-full rounded border border-slate-300 px-2 py-1.5"
              value={form.items}
              onChange={(e) => setForm((f) => ({ ...f, items: e.target.value }))}
              placeholder="Lista de itens (visível no relatório ao passar o mouse sobre o objeto)"
            />
          </label>
        )}
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Responsável</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.responsible}
            onChange={(e) =>
              setForm((f) => ({ ...f, responsible: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Data de início</span>
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
              value={form.startDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, startDate: e.target.value }))
              }
              disabled={disabled}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Data de vencimento</span>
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
        </div>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Fase procedimental</span>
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
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Fase (detalhe)</span>
          <input
            className="w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.phaseDetail}
            onChange={(e) =>
              setForm((f) => ({ ...f, phaseDetail: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-slate-600">Comentários</span>
          <textarea
            className="min-h-[96px] w-full rounded border border-slate-300 px-2 py-1.5 disabled:bg-slate-50"
            value={form.comments}
            onChange={(e) =>
              setForm((f) => ({ ...f, comments: e.target.value }))
            }
            disabled={disabled}
          />
        </label>
        {initial.isArchived && (
          <p className="text-sm font-medium text-amber-800">Registro arquivado.</p>
        )}
      </div>
    </div>
  );
}
