import { getAgent } from "@/lib/fixtures/agents";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import { computeMetrics, recommendDecision, runAgentOnSample } from "@/lib/metrics";
import type { DiscoverySession } from "@/lib/types";

export function createDemoEvaluation(createdAt: string) {
  const agent = getAgent("doc-triage-prime")!;
  const discovery: DiscoverySession = {
    id: "disc_demo",
    routineId: "doc-conference",
    routineLabel: "Conferência documental mensal",
    agentId: agent.id,
    sampleSize: 12,
    successCriteria:
      "Acurácia ≥ 90% e zero erros críticos em documentos jurídicos sensíveis",
    unacceptableError:
      "Classificar contrato/procuração sensível sem flag de revisão humana",
    baselineMinutesPerCase: 8,
    baselineHourlyCost: 75,
    monthlyVolume: 2000,
    createdAt,
  };
  const results = runAgentOnSample(agent.id, SAMPLE_CASES).map((r) => ({
    ...r,
    reviewed: true,
  }));
  const metrics = computeMetrics({ results, discovery, agent });
  const recommendation = recommendDecision(metrics);
  return { agent, discovery, results, metrics, recommendation };
}
