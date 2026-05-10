"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useEditMode } from "@/components/use-edit-mode";
import { NEW_BIDDING_BLOCK, type NewBiddingBlockType } from "@/lib/enums";
import {
  newBiddingBlockFormLabel,
  newBiddingBlockShortLabel,
} from "@/lib/nova-licitacao-ui";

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

export function NewBiddingDetail({
  initial,
  showMoveBanner,
}: {
  initial: NewBiddingJson;
  showMoveBanner?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { edit, loaded } = useEditMode();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [moveSuccess, setMoveSuccess] = useState(false);
  const [moveModal, setMoveModal] = useState<null | "contract" | "ata">(null);
  const [moveResponsible, setMoveResponsible] = useState("");
  const [moveLoading, setMoveLoading] = useState(false);

  useEffect(() => {
    if (showMoveBanner) {
      setMoveSuccess(true);
      router.replace(pathname, { scroll: false });
    }
  }, [showMoveBanner, pathname, router]);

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
      blockType: form.blockType as NewBiddingBlockType,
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

  async function unarchive() {
    if (!confirm("Desarquivar este registro? Ele voltará às listagens ativas."))
      return;
    setError(null);
    const res = await fetch(`/api/nova-licitacao/${initial.id}`, {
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

  async function submitMove() {
    if (!moveModal) return;
    const r = moveResponsible.trim();
    if (!r) {
      setError("Informe o responsável no modal.");
      return;
    }
    setMoveLoading(true);
    setError(null);
    const url =
      moveModal === "contract"
        ? "/api/move/nova-licitacao-to-contract"
        : "/api/move/nova-licitacao-to-ata";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: initial.id, responsible: r }),
    });
    const j = await res.json().catch(() => ({}));
    setMoveLoading(false);
    if (!res.ok) {
      setError((j as { error?: string }).error ?? "Não foi possível mover.");
      return;
    }
    const newId = (j as { id?: string }).id;
    setMoveModal(null);
    setMoveResponsible("");
    if (newId) {
      const dest =
        moveModal === "contract" ? `/contratos/${newId}` : `/atas/${newId}`;
      router.push(`${dest}?movido=1`);
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {moveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-lg"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              {moveModal === "contract"
                ? "Enviar para Contratos"
                : "Enviar para Atas (ARP)"}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Será criado um novo registro no módulo de destino e este item em Nova
              licitação será <strong>arquivado</strong>.
            </p>
            <label className="mt-4 block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Responsável <span className="text-red-600">*</span>
              </span>
              <input
                className="w-full rounded border border-slate-300 px-3 py-2"
                value={moveResponsible}
                onChange={(e) => setMoveResponsible(e.target.value)}
                placeholder="Nome do responsável no módulo de destino"
                autoFocus
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-800 hover:bg-slate-50"
                onClick={() => {
                  setMoveModal(null);
                  setMoveResponsible("");
                }}
                disabled={moveLoading}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
                onClick={submitMove}
                disabled={moveLoading}
              >
                {moveLoading ? "Movendo..." : "Confirmar envio"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/nova-licitacao"
          className="text-sm text-[var(--accent)] hover:underline"
        >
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
            {!initial.isArchived &&
              initial.blockType === NEW_BIDDING_BLOCK.EXPIRING_CONTRACT && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMoveResponsible("");
                    setMoveModal("contract");
                  }}
                  className="rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Enviar para Contratos
                </button>
              )}
            {!initial.isArchived &&
              initial.blockType === NEW_BIDDING_BLOCK.CONTRACT_OR_ARP && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMoveResponsible("");
                    setMoveModal("ata");
                  }}
                  className="rounded border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Enviar para Atas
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

      <p className="text-sm text-slate-600">
        Tipo:{" "}
        <strong>
          {newBiddingBlockShortLabel[form.blockType as NewBiddingBlockType] ??
            form.blockType}
        </strong>
      </p>
      <h1 className="text-2xl font-semibold text-slate-900">Nova licitação</h1>
      {moveSuccess && (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Registro movido com sucesso. O item de origem foi arquivado.
        </p>
      )}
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
            <span className="mb-1 block text-slate-600">Tipo do registro</span>
            <select
              className="w-full rounded border border-slate-300 px-2 py-1.5"
              value={form.blockType}
              onChange={(e) =>
                setForm((f) => ({ ...f, blockType: e.target.value }))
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
        )}
        {initial.isArchived && (
          <p className="text-sm font-medium text-amber-800">Registro arquivado.</p>
        )}
      </div>
    </div>
  );
}
