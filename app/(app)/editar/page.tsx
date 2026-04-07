"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function EditarPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError((j as { error?: string }).error ?? "Falha na autenticação.");
      setLoading(false);
      return;
    }
    setPassword("");
    router.refresh();
    router.push("/");
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <Link href="/" className="text-sm text-[var(--accent)] hover:underline">
        ← Voltar ao painel
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Modo edição</h1>
        <p className="mt-2 text-sm text-slate-600">
          Informe a senha para liberar cadastro, alteração e arquivamento de
          registros. Sem a senha, o sistema permanece apenas em consulta.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">Senha</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
            required
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-[var(--accent)] py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
        >
          {loading ? "Verificando..." : "Liberar edição"}
        </button>
      </form>

      <p className="text-xs text-slate-500">
        Senha padrão de exemplo: <code>123</code>. Para trocar, rode{" "}
        <code>node scripts/b64-hash.js nova_senha</code> e atualize{" "}
        <code>EDIT_PASSWORD_HASH_B64</code> no <code>.env</code>.
      </p>
    </div>
  );
}
