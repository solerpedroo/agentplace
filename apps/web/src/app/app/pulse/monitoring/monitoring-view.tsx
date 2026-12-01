"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAgent } from "@/lib/fixtures/agents";
import { summarizeMonitoring } from "@/lib/monitoring/engine";
import { recalibrateFromMonitoring } from "@/lib/monitoring/recalibration";
import { MONITORING_SCENARIO_LABELS, monitoringSeries, type MonitoringScenarioId } from "@/lib/monitoring/scenarios";
import { monitoringBaselineAccuracy, monitoringCriteriaFromReport, workReport } from "@/lib/operations/work-session";
import { usePulseStore } from "@/lib/store/pulse-store";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { CHART, tooltipStyle } from "@/components/charts/chart-theme";

const healthTone = { healthy: "success", watch: "secondary", at_risk: "danger" } as const;

export default function MonitoringView() {
  const search = useSearchParams();
  const initialAgent = search.get("agent") ?? "doc-triage-prime";
  const initialScenario = (search.get("scenario") as MonitoringScenarioId | null) ?? "stable";
  const [agentId, setAgentId] = useState(initialAgent);
  const [scenario, setScenario] = useState<MonitoringScenarioId>(
    initialScenario in MONITORING_SCENARIO_LABELS ? initialScenario : "stable",
  );
  const agent = getAgent(agentId);
  const pulseReport = usePulseStore((state) => state.report);
  const pulseHistory = usePulseStore((state) => state.history);
  const pulseDiscovery = usePulseStore((state) => state.discovery);
  const pulseTrial = usePulseStore((state) => state.trial);
  const pulseHire = usePulseStore((state) => state.hire);

  const linkedReport = useMemo(() => {
    const fleetMatch = Object.values(pulseHistory)
      .map((cycle) => cycle.report)
      .find((entry) => entry?.agentId === agentId);
    return fleetMatch ?? workReport(pulseReport);
  }, [agentId, pulseHistory, pulseReport]);

  const baselineAccuracy = useMemo(() => {
    const pulse = { discovery: pulseDiscovery, trial: pulseTrial, report: pulseReport, hire: pulseHire, history: pulseHistory };
    return monitoringBaselineAccuracy(agentId, pulse, linkedReport);
  }, [agentId, linkedReport, pulseDiscovery, pulseTrial, pulseReport, pulseHire, pulseHistory]);
  const criteria = useMemo(() => monitoringCriteriaFromReport(linkedReport), [linkedReport]);

  const points = useMemo(() => (agent ? monitoringSeries(scenario, agent, baselineAccuracy) : []), [scenario, agent, baselineAccuracy]);
  const summary = useMemo(() => summarizeMonitoring(points), [points]);
  const recommendations = useMemo(() => recalibrateFromMonitoring(summary, criteria), [summary, criteria]);

  if (!agent) return <p role="alert">Agente inválido.</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <Badge variant="outline">Pulse Monitoring · cenários sintéticos</Badge>
        <h1 className="font-display text-3xl font-semibold">Acompanhamento operacional</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Série temporal gerada por regras determinísticas. Baseline de acurácia: {Math.round(baselineAccuracy * 100)}% (do relatório vinculado quando disponível).
          Critérios de recalibragem: acurácia mínima {formatPercent(criteria.minAccuracy)}, até {criteria.maxCriticalErrors} erros críticos.
        </p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium">Agente</span>
          <select value={agentId} onChange={(e) => setAgentId(e.target.value)} className="h-10 w-full rounded-lg border border-input px-3 text-sm">
            <option value="doc-triage-prime">DocTriage Prime</option>
            <option value="paperflow-lite">PaperFlow Lite</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Cenário demonstrativo</span>
          <select value={scenario} onChange={(e) => setScenario(e.target.value as MonitoringScenarioId)} className="h-10 w-full rounded-lg border border-input px-3 text-sm">
            {Object.entries(MONITORING_SCENARIO_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={healthTone[summary.health]}>Saúde: {summary.health === "healthy" ? "estável" : summary.health === "watch" ? "atenção" : "em risco"}</Badge>
        <span className="text-sm text-muted-foreground">Custo mensal simulado: {formatCurrency(summary.monthlyCost)}</span>
      </div>

      <ChartPanel>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={points}>
              <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: CHART.muted, fontSize: 11 }} />
              <YAxis domain={[0.5, 1]} tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`} tick={{ fill: CHART.muted, fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatPercent(Number(value))} />
              <Line type="monotone" dataKey="accuracy" name="Acurácia" stroke={CHART.brand} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartPanel>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Pulse Recalibration</h2>
        <ul className="space-y-3">
          {recommendations.map((item) => (
            <li key={item.id} className="rounded-xl border border-border p-4 text-sm">
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 text-muted-foreground">{item.rationale}</p>
              <ul className="mt-2 list-disc pl-5 text-muted-foreground">
                {item.suggestedActions.map((action) => <li key={action}>{action}</li>)}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">Requer aprovação humana — nenhuma ação é executada automaticamente.</p>
            </li>
          ))}
        </ul>
      </section>

      <Button asChild variant="outline"><Link href="/app/agents">Voltar a Meus agentes</Link></Button>
    </div>
  );
}

function ChartPanel({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-border bg-card p-4">{children}</div>;
}