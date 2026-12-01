import type {
  CatalogAgent,
  DiscoverySession,
  PulseReport,
  ReportDecision,
  ReportMetrics,
  TrialCaseResult,
  TrialCriteria,
  TrialJob,
} from "@/lib/types";

export const ROI_MONTHS = 12;
export const FINANCIAL_MODEL_VERSION = "cash-v1";
const DAYS_PER_MONTH = 30;

export function computeMetrics({
  results,
  discovery,
}: {
  results: TrialCaseResult[];
  discovery: DiscoverySession;
}): ReportMetrics | null {
  const casesTotal = results.length;
  if (!casesTotal) return null;
  const casesMatched = results.filter((result) => result.matched).length;
  const operatorCriticalErrors = results.filter((result) => result.operatorCritical).length;
  const criticalErrors = results.filter((result) => result.criticalError || result.operatorCritical).length;
  const { baselineMinutesPerCase, baselineHourlyCost, monthlyVolume, economics } = discovery;
  const baselineMinutesTotal = baselineMinutesPerCase * monthlyVolume;
  const agentMinutesTotal = economics.humanMinutesPerCase * monthlyVolume;
  const minutesSaved = baselineMinutesTotal - agentMinutesTotal;
  const laborValue = (minutesSaved / 60) * baselineHourlyCost;
  const recurringMonthlyCost = discovery.agentPricePerUnit * monthlyVolume + economics.recurringMonthlyCost;
  const baselineCost = (baselineMinutesTotal / 60) * baselineHourlyCost;
  const agentCost = (agentMinutesTotal / 60) * baselineHourlyCost + recurringMonthlyCost;
  const potentialMonthlySavings = laborValue - recurringMonthlyCost;
  const projectedLaborSavings = laborValue > 0 ? laborValue * economics.realizableShare : laborValue;
  const netMonthlySavings = projectedLaborSavings - recurringMonthlyCost;
  const totalInvestment = economics.initialInvestment + recurringMonthlyCost * ROI_MONTHS;

  return {
    accuracy: casesMatched / casesTotal,
    criticalErrors,
    operatorCriticalErrors,
    casesTotal,
    casesMatched,
    baselineMinutesTotal,
    agentMinutesTotal,
    minutesSaved,
    baselineCost,
    agentCost,
    potentialMonthlySavings,
    realizedMonthlySavings: null,
    recurringMonthlyCost,
    initialInvestment: economics.initialInvestment,
    netMonthlySavings,
    annualRoi: totalInvestment > 0
      ? (netMonthlySavings * ROI_MONTHS - economics.initialInvestment) / totalInvestment
      : null,
    paybackDays: netMonthlySavings > 0 && economics.initialInvestment > 0
      ? Math.ceil((economics.initialInvestment / netMonthlySavings) * DAYS_PER_MONTH)
      : null,
  };
}

export function recommendDecision(metrics: ReportMetrics, criteria: TrialCriteria): ReportDecision {
  if (metrics.netMonthlySavings <= 0) return "keep";
  if (
    metrics.criticalErrors > criteria.maxCriticalErrors ||
    metrics.accuracy < criteria.minAccuracy ||
    metrics.netMonthlySavings < criteria.minMonthlyNetSavings ||
    (metrics.annualRoi !== null && metrics.annualRoi <= 0)
  ) return "adjust";
  return "hire";
}

export function summarizeTrialOutcomes({
  agentName,
  casesTotal,
  casesMatched,
  criticalErrors,
  source = "local",
}: {
  agentName: string;
  casesTotal: number;
  casesMatched: number;
  criticalErrors: number;
  source?: "local" | "declared";
}): string {
  const accuracy = casesMatched / casesTotal;
  if (source === "declared") {
    return `Contagens sintéticas informadas para ${agentName}: ${casesTotal} casos, ${(accuracy * 100).toFixed(1)}% de acertos e ${criticalErrors} erro(s) crítico(s).`;
  }
  return `Na execução local com ${casesTotal} casos sintéticos, o perfil ${agentName} classificou corretamente ${(accuracy * 100).toFixed(1)}% dos casos. A avaliação registrou ${criticalErrors} erro(s) crítico(s).`;
}

export function buildReport({
  reportId,
  trial,
  discovery,
  agent,
  createdAt,
}: {
  reportId: string;
  trial: TrialJob;
  discovery: DiscoverySession;
  agent: CatalogAgent;
  createdAt: string;
}): PulseReport | null {
  const metrics = computeMetrics({ results: trial.results, discovery });
  if (!metrics) return null;
  return {
    id: reportId,
    trialId: trial.id,
    discoveryId: discovery.id,
    agentId: agent.id,
    metrics,
    premises: {
      monthlyVolume: discovery.monthlyVolume,
      baselineMinutesPerCase: discovery.baselineMinutesPerCase,
      baselineHourlyCost: discovery.baselineHourlyCost,
      agentPricePerUnit: discovery.agentPricePerUnit,
      baselineEvidence: discovery.baselineEvidence,
      economics: discovery.economics,
    },
    criteria: discovery.criteria,
    financialModel: FINANCIAL_MODEL_VERSION,
    unacceptableError: discovery.unacceptableError,
    opportunityId: discovery.opportunityId,
    opportunityEvidence: discovery.opportunityEvidence,
    recommendation: recommendDecision(metrics, discovery.criteria),
    narrative: summarizeTrialOutcomes({ agentName: agent.name, ...metrics }),
    createdAt,
  };
}
