import { classifyDocument, DOCUMENT_EXECUTOR_VERSION } from "@/lib/document-executor";
import { getAgent } from "@/lib/fixtures/agents";
import { DOCUMENT_DATASET_VERSION, SYNTHETIC_DOCUMENTS } from "@/lib/fixtures/documents";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import { buildReport } from "@/lib/metrics";
import { DEFAULT_TRIAL_CRITERIA } from "@/lib/trial-contracts";
import { evaluateCase } from "@/lib/trial-evaluation";
import type { DiscoverySession, TrialJob } from "@/lib/types";

const scenarios = {
  demo: { agentId: "doc-triage-prime", realizableShare: 0.7 },
  "demo-ajustar": { agentId: "paperflow-lite", realizableShare: 0.7 },
  "demo-manter": { agentId: "doc-triage-prime", realizableShare: 0 },
} as const;

export type DemoScenario = keyof typeof scenarios;

export function isDemoScenario(scenario: string): scenario is DemoScenario {
  return Object.hasOwn(scenarios, scenario);
}

export function createDemoEvaluation(createdAt: string, scenario: DemoScenario = "demo") {
  const { agentId, realizableShare } = scenarios[scenario];
  const agent = getAgent(agentId);
  if (!agent) throw new Error("Missing catalog entry for the demo.");
  const discovery: DiscoverySession = {
    id: `disc_${scenario}`,
    routineId: "doc-conference",
    routineLabel: "Conferência documental mensal",
    agentId,
    agentPricePerUnit: agent.pricePerUnit,
    sampleSize: SYNTHETIC_DOCUMENTS.length,
    successCriteria: "Acurácia ≥ 90% e zero erros críticos",
    unacceptableError: "Encaminhar documento sensível sem revisão humana",
    baselineMinutesPerCase: 8,
    baselineHourlyCost: 75,
    monthlyVolume: 2000,
    baselineEvidence: "synthetic",
    criteria: DEFAULT_TRIAL_CRITERIA,
    economics: {
      realizableShare,
      recurringMonthlyCost: 100,
      initialInvestment: 2500,
      humanMinutesPerCase: 1.5,
    },
    createdAt,
  };
  const results = SYNTHETIC_DOCUMENTS.map((input) => {
    const reference = SAMPLE_CASES.find(({ id }) => id === input.id);
    if (!reference) throw new Error("Missing ground truth for the demo.");
    const started = performance.now();
    const output = classifyDocument(agentId, input.text);
    return { ...evaluateCase(reference, output, performance.now() - started), reviewed: true };
  });
  const trial: TrialJob = {
    id: `trial_${scenario}`,
    discoveryId: discovery.id,
    agentId,
    status: "completed",
    results,
    datasetVersion: DOCUMENT_DATASET_VERSION,
    executorVersion: DOCUMENT_EXECUTOR_VERSION,
    documentIds: SYNTHETIC_DOCUMENTS.map(({ id }) => id),
    humanReviewed: true,
    completedAt: createdAt,
  };
  const report = buildReport({ reportId: scenario, trial, discovery, agent, createdAt });
  if (!report) throw new Error("Missing trial results for the demo.");
  return { agent, discovery, results, metrics: report.metrics, recommendation: report.recommendation, trial, report };
}
