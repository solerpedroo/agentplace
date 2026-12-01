import { readCheckpoint } from "@/lib/discovery/checkpoint";
import { diagnose } from "@/lib/discovery/diagnostic";
import { getAgent } from "@/lib/fixtures/agents";
import { summarizeMonitoring } from "@/lib/monitoring/engine";
import { monitoringSeries } from "@/lib/monitoring/scenarios";
import { recalibrateFromMonitoring } from "@/lib/monitoring/recalibration";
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
  pausedAgents: number;
  fleet: FleetAgentRecord[];
  monitoringHealth: "healthy" | "watch" | "at_risk" | null;
  monitoringLabel: string | null;
  alerts: DashboardAlert[];
  nextAction: { title: string; body: string; href: string; cta: string };
};

function isDemoCycle(snapshot: PulseSnapshot) {
  return snapshot.discovery?.id === "disc_demo" || snapshot.report?.id.startsWith("rep_demo");
}

export function buildOperationalDashboard(
  pulse: PulseSnapshot,
  fleet: FleetAgentRecord[],
  monitoringScenario: "stable" | "degrading" = "stable",
  checkpointOverride?: ReturnType<typeof readCheckpoint> | null,
): OperationalDashboard {
  const { discovery, trial, report, hire } = pulse;
  const workOnlyFleet = fleet.filter((entry) => !entry.reportId?.startsWith("rep_demo"));
  const activeAgents = workOnlyFleet.filter((entry) => entry.status === "active_demo" || entry.status === "hire_requested").length;
  const pausedAgents = workOnlyFleet.filter((entry) => entry.status === "paused").length;

  let monitoringHealth: OperationalDashboard["monitoringHealth"] = null;
  let monitoringLabel: string | null = null;
  const primaryFleet = workOnlyFleet.find((entry) => entry.status === "active_demo") ?? workOnlyFleet[0];
  if (primaryFleet) {
    const agent = getAgent(primaryFleet.agentId);
    if (agent) {
      const summary = summarizeMonitoring(monitoringSeries(monitoringScenario, agent, report?.metrics.accuracy ?? 0.9));
      monitoringHealth = summary.health;
      monitoringLabel = `${agent.name} · cenário ${monitoringScenario === "stable" ? "estável" : "degradando"} (sintético)`;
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
    const series = primaryFleet ? monitoringSeries(monitoringScenario, getAgent(primaryFleet.agentId)!, report?.metrics.accuracy ?? 0.9) : [];
    const recalibration = series.length ? recalibrateFromMonitoring(summarizeMonitoring(series), {
        minAccuracy: 0.85,
        maxCriticalErrors: 5,
        maxReviewRate: 0.2,
      }) : [];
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

  const investmentMonthly = report
    ? report.metrics.agentCost + report.metrics.recurringMonthlyCost
    : discovery
      ? discovery.agentPricePerUnit * discovery.monthlyVolume
      : null;
  const projectedReturnMonthly = report?.metrics.netMonthlySavings ?? null;

  let nextAction: OperationalDashboard["nextAction"];
  if (!discovery && !checkpoint) {
    nextAction = {
      title: "Mapear onde a operação perde eficiência",
      body: "Comece pelo diagnóstico para registrar rotinas e evidências.",
      href: "/app/pulse/discovery",
      cta: "Iniciar diagnóstico",
    };
  } else if (!discovery) {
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
  } else if (!report) {
    nextAction = {
      title: "Executar ou retomar o experimento",
      body: "Valide o agente compatível antes de decidir.",
      href: trial ? `/app/pulse/trials/${trial.id}` : "/app/pulse/discovery",
      cta: trial ? "Abrir teste" : "Configurar teste",
    };
  } else if (report.recommendation === "hire" && !hire) {
    nextAction = {
      title: "Registrar contratação demonstrativa",
      body: "Formalize a intenção e acompanhe na frota.",
      href: "/app/pulse/hire",
      cta: "Contratar (demo)",
    };
  } else if (hire && activeAgents === 0) {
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

  const hasWork = Boolean(discovery || report || workOnlyFleet.length);
  if (!hasWork && !checkpoint) {
    nextAction = {
      title: "Sessão de trabalho vazia",
      body: "Inicie um diagnóstico real ou use a jornada Contabilis Prime sem misturar dados.",
      href: "/demo/story",
      cta: "Abrir demonstração",
    };
  }
  if (isDemoCycle(pulse) && !hasWork) {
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
    routineLabel: discovery?.routineLabel ?? checkpoint?.intake.processes[0]?.name ?? null,
    opportunitiesReady: discovery ? opportunitiesReady || 1 : opportunitiesReady,
    opportunitiesClarify,
    discoveryReady: Boolean(checkpoint?.approvedAt ?? discovery),
    trialStatus: trial?.status ?? null,
    reportReady: Boolean(report),
    investmentMonthly,
    projectedReturnMonthly,
    activeAgents,
    pausedAgents,
    fleet: workOnlyFleet,
    monitoringHealth,
    monitoringLabel,
    alerts,
    nextAction,
  };
}