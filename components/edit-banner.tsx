"use client";

import { useRouter } from "next/navigation";

export function EditBanner({ edit }: { edit: boolean }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div
      className={`no-print flex items-center justify-between gap-4 border-b px-6 py-2 text-sm ${
        edit
          ? "border-amber-200 bg-amber-50 text-amber-950"
          : "border-slate-200 bg-white text-slate-600"
      }`}
    >
      <span>
        {edit ? (
          <>
            <strong>Modo edição ativo.</strong> Você pode cadastrar e alterar
            registros.
          </>
        ) : (
          <>
            <strong>Modo consulta.</strong> Dados somente leitura — use{" "}
            <span className="font-medium text-[var(--accent)]">Modo edição</span>{" "}
            na barra lateral para alterar.
          </>
        )}
      </span>
      {edit && (
        <button
          type="button"
          onClick={() => logout()}
          className="shrink-0 rounded border border-amber-300 bg-white px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
        >
          Encerrar edição
        </button>
      )}
    </div>
  );
}
