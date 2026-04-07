"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useEditMode } from "@/components/use-edit-mode";

type SettingsPayload = {
  altaAteDias: number;
  mediaDeDias: number;
  mediaAteDias: number;
  baixaAcimaDias: number;
};

export default function ConfiguracaoPrioridadePage() {
  const router = useRouter();
  const { edit, loaded } = useEditMode();
  const [alta, setAlta] = useState(90);
  const [mediaDe, setMediaDe] = useState(90);
  const [mediaAte, setMediaAte] = useState(120);
  const [baixaAcima, setBaixaAcima] = useState(180);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    fetch("/api/priority-settings")
      .then((r) => r.json())
      .then((d: SettingsPayload) => {
        setAlta(d.altaAteDias);
        setMediaDe(d.mediaDeDias);
        setMediaAte(d.mediaAteDias);
        setBaixaAcima(d.baixaAcimaDias);
      })
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    setError(null);
    setOk(false);
    const res = await fetch("/api/priority-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        altaAteDias: alta,
        mediaDeDias: mediaDe,
        mediaAteDias: mediaAte,
        baixaAcimaDias: baixaAcima,
      } satisfies SettingsPayload),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError((j as { error?: string }).error ?? "Erro ao salvar.");
      setSaving(false);
      return;
    }
    setOk(true);
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <Link href="/" className="text-sm text-[var(--accent)] hover:underline">
        ← Voltar ao painel
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Configurações de prioridade
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Defina as faixas em <strong>dias restantes</strong> até o vencimento. A
          prioridade é recalculada ao abrir as telas e nos relatórios.
        </p>
      </div>

      {loaded && !edit && (
        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          Para alterar, ative o{" "}
          <Link href="/editar" className="font-medium underline">
            modo edição
          </Link>
          .
        </p>
      )}

      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {ok && (
        <p className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900">
          Configurações salvas.
        </p>
      )}

      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-600">
          <strong>Alta</strong> (vermelho): menos de N dias.&nbsp;
          <strong>Média</strong> (verde): entre os dois limites inclusive.&nbsp;
          <strong>Baixa</strong> (cinza): acima do limite indicado, sem vencimento,
          ou nos dias entre o fim da média e esse limite.
        </p>
        {loading ? (
          <p className="text-sm text-slate-500">Carregando...</p>
        ) : (
          <>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Alta — menos de (dias)
              </span>
              <input
                type="number"
                min={0}
                className="w-full rounded border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                value={alta}
                onChange={(e) => setAlta(parseInt(e.target.value, 10) || 0)}
                disabled={!edit}
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Média — de (dias)
                </span>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                  value={mediaDe}
                  onChange={(e) =>
                    setMediaDe(parseInt(e.target.value, 10) || 0)
                  }
                  disabled={!edit}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium text-slate-700">
                  Média — até (dias)
                </span>
                <input
                  type="number"
                  min={0}
                  className="w-full rounded border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                  value={mediaAte}
                  onChange={(e) =>
                    setMediaAte(parseInt(e.target.value, 10) || 0)
                  }
                  disabled={!edit}
                />
              </label>
            </div>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Baixa — acima de (dias)
              </span>
              <input
                type="number"
                min={0}
                className="w-full rounded border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                value={baixaAcima}
                onChange={(e) =>
                  setBaixaAcima(parseInt(e.target.value, 10) || 0)
                }
                disabled={!edit}
              />
            </label>
            <button
              type="button"
              onClick={save}
              disabled={saving || !edit}
              className="w-full rounded bg-[var(--accent)] py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar configurações"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
