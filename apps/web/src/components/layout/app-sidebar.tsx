"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutGrid,
  Store,
  FileBarChart2,
  BookOpen,
  ClipboardList,
  Home,
} from "lucide-react";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { usePulseStore } from "@/lib/store/pulse-store";
import { BrandLogo } from "@/components/brand/brand-logo";

const links = [
  { href: "/app", label: "Visão geral", icon: Home },
  { href: "/app/marketplace", label: "Catálogo", icon: Store },
  { href: "/app/pulse", label: "Pulse", icon: Activity },
  { href: "/app/pulse/discovery", label: "Diagnóstico", icon: ClipboardList },
  { href: "/app/agents", label: "Meus agentes", icon: LayoutGrid },
  { href: "/app/pulse/monitoring", label: "Acompanhamento", icon: FileBarChart2 },
];

export function WorkspaceNav({
  collapsed = false,
  onNavigate,
  includeMethodology = false,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  includeMethodology?: boolean;
}) {
  const pathname = usePathname();
  const report = usePulseStore((s) => s.report);
  const trial = usePulseStore((s) => s.trial);
  const items = [
    ...links,
    ...(trial ? [{ href: `/app/pulse/trials/${trial.id}`, label: "Teste atual", icon: LayoutGrid }] : []),
    ...(report ? [{ href: `/app/pulse/reports/${report.id}`, label: "Relatório", icon: FileBarChart2 }] : []),
    ...(includeMethodology ? [{ href: "/methodology", label: "Metodologia", icon: BookOpen }] : []),
  ];
  const active = items.filter(({ href }) =>
    pathname === href || (href !== "/app" && pathname.startsWith(`${href}/`)),
  ).at(-1);

  return (
    <nav aria-label="Área de trabalho" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-2">
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onNavigate={onNavigate}
          aria-current={active?.href === href ? "page" : undefined}
          title={collapsed ? label : undefined}
          className={cn(
            "flex min-h-11 shrink-0 items-center rounded-lg text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            collapsed ? "justify-center" : "gap-3 px-3",
            active?.href === href
              ? "bg-brand/10 font-semibold text-brand"
              : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
          )}
        >
          <Icon className="size-[18px] shrink-0" aria-hidden="true" />
          <span className={collapsed ? "sr-only" : undefined}>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function AppSidebar({ collapsed }: { collapsed: boolean }) {
  const report = usePulseStore((s) => s.report);

  return (
    <aside
      id="workspace-sidebar"
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar/90 text-sidebar-foreground backdrop-blur-md motion-safe:transition-[width]",
        collapsed ? "w-[4.5rem]" : "w-60",
      )}
    >
      <div className={cn("flex h-16 shrink-0 items-center", collapsed ? "justify-center" : "px-6")}>
        <BrandLogo
          variant={collapsed ? "mark" : "full"}
          href="/app"
          imgClassName={collapsed ? "size-8" : "h-8 w-auto max-w-[160px]"}
        />
      </div>
      <WorkspaceNav collapsed={collapsed} />

      {!collapsed && report && (
        <div className="mx-3 mb-3 rounded-2xl border border-brand/20 bg-brand/5 p-3">
          <p className="text-[10px] uppercase tracking-wider text-brand">
            Economia líquida projetada
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight">
            {formatCurrency(report.metrics.netMonthlySavings)}
            <span className="text-xs font-normal text-muted-foreground"> /mês</span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Casos corretos {formatPercent(report.metrics.accuracy)}
          </p>
        </div>
      )}

      {!collapsed && (
        <p className="border-t border-sidebar-border px-5 py-4 text-xs leading-relaxed text-muted-foreground">
          Sessão salva neste navegador
        </p>
      )}
    </aside>
  );
}
