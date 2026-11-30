"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutGrid,
  Store,
  FileBarChart2,
  FlaskConical,
  Home,
} from "lucide-react";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";
import { usePulseStore } from "@/lib/store/pulse-store";
import { Badge } from "@/components/ui/badge";
import { BrandLogo } from "@/components/brand/brand-logo";

const links = [
  { href: "/app", label: "Visão geral", icon: Home },
  { href: "/app/marketplace", label: "Catálogo", icon: Store },
  { href: "/app/pulse", label: "Pulse", icon: Activity },
  { href: "/app/pulse/discovery", label: "Preparar teste", icon: FlaskConical },
];

export function WorkspaceNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const report = usePulseStore((s) => s.report);
  const trial = usePulseStore((s) => s.trial);
  const items = [
    ...links,
    ...(trial ? [{ href: `/app/pulse/trials/${trial.id}`, label: "Teste atual", icon: LayoutGrid }] : []),
    ...(report ? [{ href: `/app/pulse/reports/${report.id}`, label: "Relatório", icon: FileBarChart2 }] : []),
  ];
  const active = items.filter(({ href }) =>
    pathname === href || (href !== "/app" && pathname.startsWith(`${href}/`)),
  ).at(-1);

  return (
    <nav aria-label="Área de trabalho" className={cn(
      "flex gap-1",
      mobile ? "-mx-1 overflow-x-auto px-1 py-2" : "flex-1 flex-col px-3",
    )}>
      {items.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={active?.href === href ? "page" : undefined}
          className={cn(
            "flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            active?.href === href
              ? "bg-brand/10 font-semibold text-brand"
              : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function AppSidebar() {
  const demoMode = usePulseStore((s) => s.demoMode);
  const report = usePulseStore((s) => s.report);

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/90 text-sidebar-foreground backdrop-blur-md">
      <div className="px-5 py-5">
        <BrandLogo variant="full" href="/app" imgClassName="h-8 w-auto max-w-[160px]" />
      </div>
      <WorkspaceNav />

      {report && (
        <div className="mx-3 mb-3 rounded-2xl border border-brand/20 bg-brand/5 p-3">
          <p className="text-[10px] uppercase tracking-wider text-brand">
            Economia mensal estimada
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

      <div className="border-t border-sidebar-border p-4">
        {demoMode ? (
          <Badge variant="warning">Modo demo</Badge>
        ) : (
          <Badge variant="outline">Sessão local</Badge>
        )}
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Os dados desta área ficam neste navegador.
        </p>
      </div>
    </aside>
  );
}
