import type { CatalogAgent } from "@/lib/types";

export type MonitoringPoint = {
  day: number;
  volume: number;
  accuracy: number;
  criticalErrors: number;
  humanReviewRate: number;
  costPerUnit: number;
  availability: number;
};

export type MonitoringScenarioId =
  | "stable"
  | "improving"
  | "degrading"
  | "cost_rising"
  | "critical_spike"
  | "roi_lost";

export const MONITORING_SCENARIO_LABELS: Record<MonitoringScenarioId, string> = {
  stable: "Desempenho estável",
  improving: "Melhora gradual",
  degrading: "Degradação de qualidade",
  cost_rising: "Aumento de custo",
  critical_spike: "Pico de erros críticos",
  roi_lost: "ROI abaixo do esperado",
};

function series(base: Omit<MonitoringPoint, "day">, days: number, mutate: (day: number, point: MonitoringPoint) => MonitoringPoint): MonitoringPoint[] {
  return Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const point: MonitoringPoint = { day, ...base };
    return mutate(day, point);
  });
}

export function monitoringSeries(
  scenario: MonitoringScenarioId,
  agent: CatalogAgent,
  baselineAccuracy: number,
): MonitoringPoint[] {
  const base = {
    volume: 800,
    accuracy: baselineAccuracy,
    criticalErrors: 0,
    humanReviewRate: 0.12,
    costPerUnit: agent.pricePerUnit,
    availability: 0.995,
  };
  switch (scenario) {
    case "stable":
      return series(base, 30, (_d, p) => p);
    case "improving":
      return series(base, 30, (day, p) => ({
        ...p,
        accuracy: Math.min(0.99, baselineAccuracy + day * 0.002),
        humanReviewRate: Math.max(0.05, 0.12 - day * 0.002),
      }));
    case "degrading":
      return series(base, 30, (day, p) => ({
        ...p,
        accuracy: Math.max(0.6, baselineAccuracy - day * 0.01),
        humanReviewRate: Math.min(0.4, 0.12 + day * 0.008),
      }));
    case "cost_rising":
      return series(base, 30, (day, p) => ({
        ...p,
        costPerUnit: agent.pricePerUnit * (1 + day * 0.01),
      }));
    case "critical_spike":
      return series(base, 30, (day, p) => ({
        ...p,
        criticalErrors: day === 22 ? 9 : day > 22 ? 4 : 1,
        accuracy: day >= 22 ? baselineAccuracy - 0.08 : baselineAccuracy,
      }));
    case "roi_lost":
      return series({ ...base, humanReviewRate: 0.25 }, 30, (day, p) => ({
        ...p,
        accuracy: Math.max(0.55, baselineAccuracy - day * 0.006),
        volume: 800 + day * 5,
        costPerUnit: agent.pricePerUnit * 1.15,
      }));
    default:
      return series(base, 30, (_d, p) => p);
  }
}