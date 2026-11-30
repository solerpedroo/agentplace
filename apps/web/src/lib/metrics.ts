import type {
  CatalogAgent,
  DiscoverySession,
  PulseReport,
  ReportDecision,
  ReportMetrics,
  SampleCase,
  TrialCaseResult,
} from "@/lib/types";

/** Predição determinística do agente fixture — sem LLM. */
export function predictForAgent(
  agentId: string,
  sample: SampleCase,
): { predictedLabel: string; criticalError: boolean } {
  // DocTriage Prime: forte, erra só em scan borrado (c04) e bilíngue (c07)
  if (agentId === "doc-triage-prime") {
    if (sample.id === "c04") {
      return { predictedLabel: "operacoes", criticalError: false };
    }
    if (sample.id === "c07") {
      return { predictedLabel: "operacoes", criticalError: false };
    }
    return {
      predictedLabel: sample.expectedLabel,
      criticalError: false,
    };
  }

  // PaperFlow Lite: barato, erra mais e gera erro crítico em c05
  if (agentId === "paperflow-lite") {
    if (sample.id === "c04" || sample.id === "c10") {
      return { predictedLabel: "operacoes", criticalError: false };
    }
    if (sample.id === "c07") {
      return { predictedLabel: "juridico", criticalError: false };
    }
    if (sample.id === "c05") {
      // marca como não-crítico quando era crítico → erro crítico
      return { predictedLabel: "financeiro", criticalError: true };
    }
    if (sample.id === "c09") {
      return { predictedLabel: "financeiro", criticalError: false };
    }
    return {
      predictedLabel: sample.expectedLabel,
      criticalError: false,
    };
  }

  // Clause Sentinel: quase perfeito em jurídico, overfit — erra checklist/OS
  if (sample.id === "c09" || sample.id === "c06") {
    return { predictedLabel: "juridico", criticalError: false };
  }
  return {
    predictedLabel: sample.expectedLabel,
    criticalError: false,
  };
}

export function runAgentOnSample(
  agentId: string,
  samples: SampleCase[],
): TrialCaseResult[] {
  return samples.map((sample) => {
    const pred = predictForAgent(agentId, sample);
    const matched = pred.predictedLabel === sample.expectedLabel;
    const criticalError =
      pred.criticalError ||
      (sample.expectedCritical &&
        pred.predictedLabel !== sample.expectedLabel);
    return {
      caseId: sample.id,
      predictedLabel: pred.predictedLabel,
      matched,
      criticalError,
      reviewed: false,
    };
  });
}

export function computeMetrics(input: {
  results: TrialCaseResult[];
  discovery: DiscoverySession;
  agent: CatalogAgent;
}): ReportMetrics {
  const { results, discovery, agent } = input;
  const casesTotal = results.length;
  const casesMatched = results.filter((r) => r.matched).length;
  const criticalErrors = results.filter((r) => r.criticalError).length;
  const accuracy = casesTotal ? casesMatched / casesTotal : 0;

  const baselineMinutesTotal =
    discovery.baselineMinutesPerCase * discovery.monthlyVolume;
  // Agente: ~0.4 min/caso + 1.5 min revisão humana nos críticos/erros
  const reviewCases = results.filter((r) => r.criticalError || !r.matched)
    .length;
  const reviewShare = casesTotal ? reviewCases / casesTotal : 0;
  const agentMinutesPerCase = 0.4 + reviewShare * 1.5;
  const agentMinutesTotal = agentMinutesPerCase * discovery.monthlyVolume;
  const minutesSaved = Math.max(0, baselineMinutesTotal - agentMinutesTotal);

  const baselineCost =
    (baselineMinutesTotal / 60) * discovery.baselineHourlyCost;
  const agentRunCost = agent.pricePerUnit * discovery.monthlyVolume;
  const agentReviewCost =
    (agentMinutesTotal / 60) * discovery.baselineHourlyCost * 0.35;
  const agentCost = agentRunCost + agentReviewCost;
  const netMonthlySavings = baselineCost - agentCost;
  const roiMultiple =
    agentCost > 0 ? netMonthlySavings / agentCost : null;
  const paybackDays =
    netMonthlySavings > 0
      ? Math.ceil((agentCost / netMonthlySavings) * 30)
      : null;

  return {
    accuracy,
    criticalErrors,
    casesTotal,
    casesMatched,
    baselineMinutesTotal,
    agentMinutesTotal,
    minutesSaved,
    baselineCost,
    agentCost,
    netMonthlySavings,
    roiMultiple,
    paybackDays,
  };
}

export function recommendDecision(metrics: ReportMetrics): ReportDecision {
  if (metrics.criticalErrors > 0) return "adjust";
  if (metrics.accuracy >= 0.9 && metrics.netMonthlySavings > 0) return "hire";
  if (metrics.netMonthlySavings <= 0) return "keep";
  return "adjust";
}

export function buildFallbackNarrative(report: {
  agentName: string;
  metrics: ReportMetrics;
  recommendation: ReportDecision;
  premises: PulseReport["premises"];
}): string {
  const { agentName, metrics, recommendation, premises } = report;
  const recLabel =
    recommendation === "hire"
      ? "contratar em piloto supervisionado"
      : recommendation === "adjust"
        ? "ajustar critérios / agente antes de contratar"
        : "manter processo atual por enquanto";

  return [
    `No trial de ${metrics.casesTotal} casos sintéticos, ${agentName} atingiu ${(metrics.accuracy * 100).toFixed(1)}% de acurácia com ${metrics.criticalErrors} erro(s) crítico(s).`,
    `Com volume mensal de ${premises.monthlyVolume} documentos e baseline de ${premises.baselineMinutesPerCase} min/caso a R$ ${premises.baselineHourlyCost}/h, a economia líquida estimada é de R$ ${Math.round(metrics.netMonthlySavings).toLocaleString("pt-BR")}/mês.`,
    `Recomendação: ${recLabel}. Premissas e números são auditáveis — a narrativa não altera as métricas.`,
  ].join(" ");
}
