import { readCheckpoint } from "@/lib/discovery/checkpoint";
import { diagnose } from "@/lib/discovery/diagnostic";
import { getAgent } from "@/lib/fixtures/agents";
import { summarizeMonitoring } from "@/lib/monitoring/engine";
import { monitoringSeries } from "@/lib/monitoring/scenarios";
import { recalibrateFromMonitoring } from "@/lib/monitoring/recalibration";
import {
  hasActiveWorkSession,
  isDemoPulseSnapshot,
  monitoringBaselineAccuracy,
  isDemoReportId,
  monitoringCriteriaFromReport,
  monthlyInvestmentEstimate,
  resolveReportById,
  workDiscovery,
  workFleet,
  workReport,
} from "@/lib/operations/work-session";
import type { FleetAgentRecord } from "@/lib/types";
import type { PulseSnapshot } from "@/lib/store/pulse-persistence";

export type DashboardAlert = {
  severity: "info" | "attention" | "urgent";
  title: string;
  href: string;
};

export type OperationalDashboard = {
  source: "work_session" | "empty";
  routineLabel: string | null;
  opportunitiesReady: number;
  opportunitiesClarify: number;
  discoveryReady: boolean;
  trialStatus: string | null;
  reportReady: boolean;
  investmentMonthly: number | null;
  projectedReturnMonthly: number | null;
  activeAgents: number;
  pendingActivations: number;
  pausedAgents: number;
  fleet: FleetAgentRecord[];
  monitoringHealth: "healthy" | "watch" | "at_risk" | null;
  monitoringLabel: string | null;
  alerts: DashboardAlert[];
  nextAction: { title: string; body: string; href: string; cta: string };
};

export function buildOperationalDashboard(
  pulse: PulseSnapshot,
  fleet: FleetAgentRecord[],
  monitoringScenario: "stable" | "degrading" = "stable",
  checkpointOverride?: ReturnType<typeof readCheckpoint> | null,
): OperationalDashboard {
  const { discovery, trial, report, hire } = pulse;
  const workOnlyFleet = workFleet(fleet);
  const activeAgents = workOnlyFleet.filter((entry) => entry.status === "active_demo").length;
  const pendingActivations = workOnlyFleet.filter((entry) => entry.status === "hire_requested").length;
  const pausedAgents = workOnlyFleet.filter((entry) => entry.status === "paused").length;
  const workReportSnapshot = workReport(report);
  const workDiscoverySession = workDiscovery(discovery);

  let monitoringHealth: OperationalDashboard["monitoringHealth"] = null;
  let monitoringLabel: string | null = null;
  const primaryFleet = workOnlyFleet.find((entry) => entry.status === "active_demo") ?? workOnlyFleet[0];
  if (primaryFleet) {
    const agent = getAgent(primaryFleet.agentId);
    if (agent) {
      const fleetLinkedReport = resolveReportById(pulse, primaryFleet.reportId) ?? workReportSnapshot;
      const baselineAccuracy = monitoringBaselineAccuracy(primaryFleet.agentId, pulse, fleetLinkedReport);
      const summary = summarizeMonitoring(monitoringSeries(monitoringScenario, agent, baselineAccuracy));
      monitoringHealth = summary.health;
      monitoringLabel = `${agent.name} · baseline ${Math.round(baselineAccuracy * 100)}% · cenário ${monitoringScenario === "stable" ? "estável" : "degradando"} (sintético)`;
    }
  }

  const alerts: DashboardAlert[] = [];
  if (trial?.status === "needs_review") {
    alerts.push({ severity: "attention", title: "Revisão humana pendente no teste", href: `/app/pulse/trials/${trial.id}` });
  }
  if (monitoringHealth === "at_risk") {
    alerts.push({ severity: "urgent", title: "Agente em risco no monitoramento sintético", href: `/app/pulse/monitoring?agent=${primaryFleet?.agentId ?? "doc-triage-prime"}&scenario=degrading` });
  }
  if (monitoringHealth === "at_risk" || monitoringHealth === "watch") {
    const agent = primaryFleet ? getAgent(primaryFleet.agentId) : null;
    const fleetLinkedReport = primaryFleet ? resolveReportById(pulse, primaryFleet.reportId) ?? workReportSnapshot : null;
    const baselineAccuracy = primaryFleet ? monitoringBaselineAccuracy(primaryFleet.agentId, pulse, fleetLinkedReport) : 0.9;
    const criteria = monitoringCriteriaFromReport(fleetLinkedReport ?? workReportSnapshot);
    const series = agent ? monitoringSeries(monitoringScenario, agent, baselineAccuracy) : [];
    const recalibration = series.length ? recalibrateFromMonitoring(summarizeMonitoring(series), criteria) : [];
    if (recalibration.some((item) => item.severity === "urgent")) {
      alerts.push({ severity: "urgent", title: "Recalibragem recomendada", href: `/app/pulse/monitoring?scenario=${monitoringScenario}` });
    }
  }

  let checkpoint: ReturnType<typeof readCheckpoint> | null = checkpointOverride === undefined ? null : checkpointOverride;
  if (checkpointOverride === undefined && typeof window !== "undefined") {
    try {
      checkpoint = readCheckpoint();
    } catch {
      alerts.push({ severity: "attention", title: "Diagnóstico local precisa ser revisado", href: "/app/pulse/discovery" });
    }
  }
  const opportunities = checkpoint?.intake ? diagnose(checkpoint.intake) : [];
  const opportunitiesReady = opportunities.filter((entry) => entry.status === "ready").length;
  const opportunitiesClarify = opportunities.filter((entry) => entry.status === "clarify").length;

  const investmentMonthly = monthlyInvestmentEstimate(pulse);
  const projectedReturnMonthly = workReportSnapshot?.metrics.netMonthlySavings ?? null;

  const workHire = hire && !isDemoReportId(hire.reportId) ? hire : null;

  let nextAction: OperationalDashboard["nextAction"];
  if (!workDiscoverySession && !checkpoint) {
    nextAction = {
      title: "Mapear onde a operação perde eficiência",
      body: "Comece pelo diagnóstico para registrar rotinas e evidências.",
      href: "/app/pulse/discovery",
      cta: "Iniciar diagnóstico",
    };
  } else if (!workDiscoverySession) {
    nextAction = {
      title: "Concluir o diagnóstico salvo",
      body: "Há um rascunho local. Revise e avance para a experimentação.",
      href: "/app/pulse/discovery",
      cta: "Abrir diagnóstico",
    };
  } else if (trial?.status === "needs_review") {
    nextAction = {
      title: "Revisar casos do teste",
      body: "A acurácia só entra no relatório após a revisão humana.",
      href: `/app/pulse/trials/${trial.id}`,
      cta: "Revisar teste",
    };
  } else if (!workReportSnapshot) {
    nextAction = {
      title: "Executar ou retomar o experimento",
      body: "Valide o agente compatível antes de decidir.",
      href: trial ? `/app/pulse/trials/${trial.id}` : "/app/pulse/discovery",
      cta: trial ? "Abrir teste" : "Configurar teste",
    };
  } else if (workReportSnapshot.recommendation === "hire" && !workHire) {
    nextAction = {
      title: "Registrar contratação demonstrativa",
      body: "Formalize a intenção e acompanhe na frota.",
      href: "/app/pulse/hire",
      cta: "Contratar (demo)",
    };
  } else if (workHire && activeAgents === 0) {
    nextAction = {
      title: "Ativar agente na frota",
      body: "A solicitação foi registrada. Ative o acompanhamento.",
      href: "/app/agents",
      cta: "Gerir frota",
    };
  } else {
    nextAction = {
      title: "Monitorar desempenho operacional",
      body: "Acompanhe indicadores sintéticos e recalibre quando necessário.",
      href: "/app/pulse/monitoring",
      cta: "Abrir monitoring",
    };
  }

  const hasWork = hasActiveWorkSession(pulse, fleet, checkpoint);
  if (!hasWork) {
    nextAction = {
      title: "Sessão de trabalho vazia",
      body: "Inicie um diagnóstico real ou use a jornada Contabilis Prime sem misturar dados.",
      href: "/demo/story",
      cta: "Abrir demonstração",
    };
  }
  if (isDemoPulseSnapshot(pulse) && !hasWork) {
    return {
      source: "empty",
      routineLabel: null,
      opportunitiesReady: 0,
      opportunitiesClarify: 0,
      discoveryReady: false,
      trialStatus: null,
      reportReady: false,
      investmentMonthly: null,
      projectedReturnMonthly: null,
      activeAgents: 0,
      pendingActivations: 0,
      pausedAgents: 0,
      fleet: workOnlyFleet,
      monitoringHealth: null,
      monitoringLabel: null,
      alerts: [],
      nextAction: {
        title: "Sessão de trabalho vazia",
        body: "Use /demo/story para a banca ou inicie um diagnóstico real neste navegador.",
        href: "/demo/story",
        cta: "Abrir demonstração",
      },
    };
  }

  return {
    source: hasWork ? "work_session" : "empty",
    routineLabel: workDiscoverySession?.routineLabel ?? checkpoint?.intake.processes[0]?.name ?? null,
    opportunitiesReady: workDiscoverySession ? opportunitiesReady || 1 : opportunitiesReady,
    opportunitiesClarify,
    discoveryReady: Boolean(checkpoint?.approvedAt ?? workDiscoverySession),
    trialStatus: trial?.status ?? null,
    reportReady: Boolean(workReportSnapshot),
    investmentMonthly,
    projectedReturnMonthly,
    activeAgents,
    pendingActivations,
    pausedAgents,
    fleet: workOnlyFleet,
    monitoringHealth,
    monitoringLabel,
    alerts,
    nextAction,
  };
}