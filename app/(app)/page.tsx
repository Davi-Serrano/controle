import Link from "next/link";
import { getDashboardData } from "@/lib/dashboard";
import { formatDateBR } from "@/lib/labels";

function isDatabaseUnreachable(err: unknown): boolean {
  const code =
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code: unknown }).code === "string"
      ? (err as { code: string }).code
      : "";
  if (code === "P1001") return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /can't reach database|connect econnrefused|ECONNREFUSED|P1001/i.test(
    msg,
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ horizonte?: string }>;
}) {
  const sp = await searchParams;
  const days = Math.min(365, Math.max(7, parseInt(sp.horizonte ?? "90", 10) || 90));

  let data: Awaited<ReturnType<typeof getDashboardData>>;
  try {
    data = await getDashboardData({ dueDays: days });
  } catch (err) {
    if (!isDatabaseUnreachable(err)) throw err;
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-lg border border-amber-200 bg-amber-50 p-6 text-slate-900 shadow-sm">
        <h1 className="text-xl font-semibold text-amber-950">
          Banco de dados indisponível
        </h1>
        <p className="text-sm text-amber-950/90">
          O aplicativo não conseguiu conectar ao PostgreSQL configurado em{" "}
          <code className="rounded bg-amber-100/80 px-1 font-mono text-xs">
            DATABASE_URL
          </code>
          . Em desenvolvimento local, o projeto espera o Postgres na porta{" "}
          <strong>5433</strong> (veja <code className="font-mono text-xs">docker-compose.yml</code>
          ).
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-amber-950/90">
          <li>
            Na pasta do projeto, execute:{" "}
            <code className="rounded bg-amber-100/80 px-1.5 py-0.5 font-mono text-xs">
              docker compose up -d
            </code>
          </li>
          <li>
            Confirme <code className="font-mono text-xs">.env.local</code> com algo
            como:{" "}
            <code className="mt-1 block break-all rounded bg-amber-100/80 p-2 font-mono text-[11px]">
              DATABASE_URL=&quot;postgresql://postgres:dev@localhost:5433/controle?schema=public&quot;
            </code>
          </li>
          <li>
            Se o banco for novo:{" "}
            <code className="rounded bg-amber-100/80 px-1 font-mono text-xs">
              npx prisma migrate deploy
            </code>{" "}
            e opcionalmente{" "}
            <code className="rounded bg-amber-100/80 px-1 font-mono text-xs">
              npm run db:seed
            </code>
            .
          </li>
        </ol>
        <p className="text-xs text-amber-900/80">
          Detalhe técnico:{" "}
          {err instanceof Error ? err.message : "erro desconhecido"}
        </p>
        <p className="text-sm">
          <Link href="/editar" className="text-[var(--accent)] hover:underline">
            Modo edição
          </Link>{" "}
          e outras páginas também precisam do banco ativo.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Visão geral alinhada ao controle da planilha — contratos prorrogáveis,
          atas (ARP) e nova licitação.
        </p>
      </div>

      <form className="no-print flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-slate-600">Vencimentos nos próximos (dias)</span>
          <input
            name="horizonte"
            type="number"
            min={7}
            max={365}
            defaultValue={days}
            className="w-28 rounded border border-slate-300 px-2 py-1.5"
          />
        </label>
        <button
          type="submit"
          className="rounded bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-blue-900"
        >
          Aplicar
        </button>
      </form>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Contratos ativos"
          value={data.totals.contracts}
          href="/contratos"
        />
        <StatCard
          title="Atas (ARP) ativas"
          value={data.totals.atas}
          href="/atas"
        />
        <StatCard
          title="Nova licitação"
          value={data.totals.novaLicitacao}
          href="/nova-licitacao"
        />
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Total geral
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
            {data.totals.all}
          </p>
          <p className="mt-1 text-xs text-slate-500">Registros não arquivados</p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Vencimentos próximos ({data.dueSoon.horizonDays} dias)
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li>
              Contratos:{" "}
              <strong className="tabular-nums">{data.dueSoon.contracts}</strong>
            </li>
            <li>
              Atas:{" "}
              <strong className="tabular-nums">{data.dueSoon.atas}</strong>
            </li>
            <li>
              Nova licitação:{" "}
              <strong className="tabular-nums">
                {data.dueSoon.novaLicitacao}
              </strong>
            </li>
          </ul>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Distribuição por fase procedimental
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Contratos + atas (ativos)
          </p>
          <ul className="mt-3 max-h-48 space-y-1.5 overflow-auto text-sm">
            {data.phaseDistribution.length === 0 ? (
              <li className="text-slate-500">Sem dados.</li>
            ) : (
              data.phaseDistribution.map((p) => (
                <li
                  key={p.name}
                  className="flex justify-between gap-2 border-b border-slate-100 py-1"
                >
                  <span className="text-slate-700">{p.name}</span>
                  <span className="shrink-0 tabular-nums font-medium text-slate-900">
                    {p.count}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <UpcomingTable
          title="Contratos — próximos vencimentos"
          rows={data.upcomingContracts.map((c) => ({
            id: c.id,
            label: c.contractNumber,
            due: c.dueDate,
            phase: c.proceduralPhase?.name,
          }))}
          hrefBase="/contratos"
        />
        <UpcomingTable
          title="Atas — próximos vencimentos"
          rows={data.upcomingAtas.map((c) => ({
            id: c.id,
            label: c.arpNumber,
            due: c.dueDate,
            phase: c.proceduralPhase?.name,
          }))}
          hrefBase="/atas"
        />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  href,
}: {
  title: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
        {value}
      </p>
    </Link>
  );
}

function UpcomingTable({
  title,
  rows,
  hrefBase,
}: {
  title: string;
  rows: {
    id: string;
    label: string;
    due: Date | null;
    phase?: string | null;
  }[];
  hrefBase: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-500">
              <th className="pb-2 pr-2 font-medium">Identificador</th>
              <th className="pb-2 pr-2 font-medium">Vencimento</th>
              <th className="pb-2 font-medium">Fase</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-slate-500">
                  Nenhum no período.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-2 pr-2">
                    <Link
                      href={`${hrefBase}/${r.id}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {r.label}
                    </Link>
                  </td>
                  <td className="py-2 pr-2 tabular-nums text-slate-700">
                    {formatDateBR(r.due)}
                  </td>
                  <td className="max-w-[12rem] truncate py-2 text-slate-600">
                    {r.phase ?? "—"}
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
