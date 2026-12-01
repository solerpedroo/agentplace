import type { MonitoringSummary } from "./engine";

export type RecalibrationSeverity = "info" | "attention" | "urgent";

export type RecalibrationRecommendation = {
  id: string;
  severity: RecalibrationSeverity;
  title: string;
  rationale: string;
  suggestedActions: string[];
  evidence: string[];
  requiresHumanApproval: true;
};

export function recalibrateFromMonitoring(summary: MonitoringSummary, criteria: {
  minAccuracy: number;
  maxCriticalErrors: number;
  maxReviewRate: number;
}): RecalibrationRecommendation[] {
  const items: RecalibrationRecommendation[] = [];
  if (summary.accuracyTrend >= -0.01 && summary.criticalTotal <= criteria.maxCriticalErrors && summary.avgReviewRate <= criteria.maxReviewRate) {
    items.push({
      id: "maintain",
      severity: "info",
      title: "Manter estratégia atual",
      rationale: "Os indicadores permanecem compatíveis com os critérios definidos no experimento.",
      suggestedActions: ["Continue o monitoramento semanal.", "Registre mudanças de volume ou processo."],
      evidence: summary.insights,
      requiresHumanApproval: true,
    });
    return items;
  }
  if (summary.accuracyTrend < -0.03) {
    items.push({
      id: "investigate-quality",
      severity: "attention",
      title: "Investigar queda de qualidade",
      rationale: "A acurácia observada deteriorou em relação ao início do período.",
      suggestedActions: ["Revisar amostra recente.", "Comparar com baseline do Discovery.", "Reexecutar experimento supervisionado."],
      evidence: summary.insights,
      requiresHumanApproval: true,
    });
  }
  if (summary.criticalTotal > criteria.maxCriticalErrors) {
    items.push({
      id: "raise-supervision",
      severity: "urgent",
      title: "Aumentar supervisão humana",
      rationale: "Erros críticos excederam o limite acordado no teste.",
      suggestedActions: ["Elevar revisão a 100% temporariamente.", "Pausar expansão de volume.", "Registrar causa raiz por caso."],
      evidence: [`Total de erros críticos: ${summary.criticalTotal}.`],
      requiresHumanApproval: true,
    });
  }
  if (summary.avgReviewRate > criteria.maxReviewRate) {
    items.push({
      id: "adjust-criteria",
      severity: "attention",
      title: "Ajustar critérios ou agente",
      rationale: "O retrabalho humano consome capacidade além do previsto.",
      suggestedActions: ["Comparar agentes alternativos no catálogo.", "Revisar limite de erro aceitável.", "Avaliar pausa demonstrativa."],
      evidence: summary.insights,
      requiresHumanApproval: true,
    });
  }
  if (!items.length) {
    items.push({
      id: "monitor",
      severity: "info",
      title: "Continuar observação",
      rationale: "Evidência insuficiente para uma recomendação forte.",
      suggestedActions: ["Colete mais um ciclo de monitoramento antes de decidir."],
      evidence: summary.insights,
      requiresHumanApproval: true,
    });
  }
  return items;
}