"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/contratos", label: "Contratos" },
  { href: "/atas", label: "Atas (ARP)" },
  { href: "/nova-licitacao", label: "Nova licitação" },
  { href: "/relatorios", label: "Relatórios" },
  { href: "/configuracoes/prioridade", label: "Prioridade (dias)" },
  { href: "/editar", label: "Modo edição" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="no-print flex w-56 shrink-0 flex-col border-r border-slate-200 bg-[var(--sidebar)] text-[var(--sidebar-fg)]">
      <div className="border-b border-slate-600 px-4 py-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Gestão de contratos
        </p>
        <p className="mt-1 text-sm font-semibold leading-tight">
          Controle de atividades — 2026
        </p>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {links.map((l) => {
          const active =
            l.href === "/"
              ? pathname === "/"
              : pathname === l.href || pathname.startsWith(l.href + "/");
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-slate-700 font-medium text-white"
                  : "text-slate-300 hover:bg-slate-700/80 hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
