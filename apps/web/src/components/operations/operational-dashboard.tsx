"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KpiStat } from "@/components/charts/kpi-stat";
import { buildOperationalDashboard } from "@/lib/operations/dashboard-snapshot";
import { useFleetStore } from "@/lib/store/fleet-store";
import { usePulseStore } from "@/lib/store/pulse-store";
import { formatCurrency } from "@/lib/utils";

const healthLabel = { healthy: "Estável", watch: "Atenção", at_risk: "Em risco" } as const;

export function OperationalDashboard() {
  const discovery = usePulseStore((s) => s.discovery);
  const trial = usePulseStore((s) => s.trial);
  const report = usePulseStore((s) => s.report);
  const hire = usePulseStore((s) => s.hire);
  const fleet = useFleetStore((s) => s.agents ?? []);
  const scenario = fleet.some((a) => a.status === "active_demo" && !a.reportId?.startsWith("rep_demo")) ? "stable" : "degrading";
  const dashboard = useMemo(() => {
    const { history } = usePulseStore.getState();
    return buildOperationalDashboard({ discovery, trial, report, hire, history }, fleet, scenario);
  }, [discovery, trial, report, hire, fleet, scenario]);

  return (
    <section aria-labelledby="ops-dashboard" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">Inteligência operacional</p>
          <h2 id="ops-dashboard" className="font-display text-2xl font-semibold">Painel da operação</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Indicadores derivados desta sessão de trabalho. Cenários de monitoring são sintéticos e identificados.
            {dashboard.source === "empty" && " Nenhum ciclo ativo — use a demonstração sem contaminar este navegador."}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/demo/story">Demo para banca</Link>
        </Button>
      </div>

      {dashboard.alerts.length > 0 && (
        <ul className="space-y-2">
          {dashboard.alerts.map((alert) => (
            <li key={alert.title}>
              <Link href={alert.href} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm hover:bg-muted/50">
                <AlertTriangle className={`size-4 ${alert.severity === "urgent" ? "text-destructive" : "text-amber-600"}`} aria-hidden="true" />
                <span className="font-medium">{alert.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStat label="Onde perde eficiência" value={dashboard.routineLabel ?? "—"}
          hint={dashboard.opportunitiesClarify ? `${dashboard.opportunitiesClarify} ponto(s) a esclarecer` : dashboard.opportunitiesReady ? `${dashboard.opportunitiesReady} oportunidade(s) prontas` : "Sem baseline"} tone="brand" />
        <KpiStat label="Investimento estimado / mês" value={dashboard.investmentMonthly !== null ? formatCurrency(dashboard.investmentMonthly) : "—"} tone="default" delay={0.05} />
        <KpiStat label="Retorno projetado / mês" value={dashboard.projectedReturnMonthly !== null ? formatCurrency(dashboard.projectedReturnMonthly) : "—"}
          tone={(dashboard.projectedReturnMonthly ?? 0) > 0 ? "success" : "default"} delay={0.1} />
        <KpiStat label="Agentes gerando valor" value={String(dashboard.activeAgents)}
          hint={`${dashboard.pausedAgents} pausados · frota ${dashboard.activeAgents + dashboard.pausedAgents}`} tone="brand" delay={0.15} />
      </div>

      {dashboard.monitoringHealth && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm">
          <p><span className="font-medium">Monitoring:</span> {dashboard.monitoringLabel}</p>
          <Badge variant={dashboard.monitoringHealth === "at_risk" ? "danger" : dashboard.monitoringHealth === "watch" ? "secondary" : "success"}>
            {healthLabel[dashboard.monitoringHealth]}
          </Badge>
          <Button asChild variant="ghost" size="sm"><Link href="/app/pulse/monitoring">Detalhes</Link></Button>
        </motion.div>
      )}

      <div className="rounded-2xl bg-[var(--ap-pulse-surface)] p-5 text-[var(--ap-pulse-text)]">
        <h3 className="font-display text-xl font-semibold">{dashboard.nextAction.title}</h3>
        <p className="mt-2 text-sm text-[var(--ap-ice)]/85">{dashboard.nextAction.body}</p>
        <Button asChild className="mt-4 bg-[var(--ap-ice)] text-[var(--ap-navy)] hover:bg-white">
          <Link href={dashboard.nextAction.href}>{dashboard.nextAction.cta}<ArrowRight className="size-4" /></Link>
        </Button>
      </div>
    </section>
  );
}