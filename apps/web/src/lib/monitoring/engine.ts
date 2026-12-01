import type { MonitoringPoint } from "./scenarios";

export type MonitoringHealth = "healthy" | "watch" | "at_risk";

export type MonitoringSummary = {
  health: MonitoringHealth;
  accuracyTrend: number;
  criticalTotal: number;
  avgReviewRate: number;
  monthlyCost: number;
  availability: number;
  insights: string[];
};

function mean(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

export function summarizeMonitoring(points: MonitoringPoint[]): MonitoringSummary {
  if (!points.length) {
    return { health: "watch", accuracyTrend: 0, criticalTotal: 0, avgReviewRate: 0, monthlyCost: 0, availability: 0, insights: ["Sem dados de monitoramento ainda."] };
  }
  const firstWindow = points.slice(0, Math.min(7, points.length));
  const lastWindow = points.slice(-Math.min(7, points.length));
  const accuracyTrend = mean(lastWindow.map((p) => p.accuracy)) - mean(firstWindow.map((p) => p.accuracy));
  const criticalTotal = points.reduce((sum, p) => sum + p.criticalErrors, 0);
  const avgReviewRate = mean(points.map((p) => p.humanReviewRate));
  const last = points[points.length - 1];
  const monthlyCost = last.volume * last.costPerUnit;
  const availability = mean(points.map((p) => p.availability));
  const insights: string[] = [];
  if (accuracyTrend < -0.03) insights.push("Acurácia caiu em relação à primeira semana.");
  if (criticalTotal > 20) insights.push("Volume de erros críticos elevado no período.");
  if (avgReviewRate > 0.22) insights.push("Revisão humana acima do esperado para o piloto.");
  if (last.costPerUnit > points[0].costPerUnit * 1.08) insights.push("Custo por execução subiu ao longo do período.");
  if (!insights.length) insights.push("Indicadores estáveis dentro dos limites do cenário sintético.");
  let health: MonitoringHealth = "healthy";
  if (accuracyTrend < -0.05 || criticalTotal > 30 || avgReviewRate > 0.28) health = "at_risk";
  else if (accuracyTrend < -0.02 || criticalTotal > 12 || avgReviewRate > 0.18) health = "watch";
  return { health, accuracyTrend, criticalTotal, avgReviewRate, monthlyCost, availability, insights };
}