import type { DocumentExecutor } from "@/lib/document-executor";
import { evaluateTrial, MAX_EXECUTION_MS } from "@/lib/trial-evaluation";
import type { DocumentInput, SampleCase } from "@/lib/types";

export type VersionedAgent = {
  id: string;
  version: string;
  execute: DocumentExecutor;
};

export async function executeDocumentRun({
  agent, dataset, signal, deadlineMs = MAX_EXECUTION_MS,
}: {
  agent: VersionedAgent;
  dataset: { version: string; inputs: readonly DocumentInput[]; references: readonly SampleCase[] };
  signal?: AbortSignal;
  deadlineMs?: number;
}) {
  const startedAt = new Date().toISOString();
  const started = performance.now();
  const outcome = await evaluateTrial(dataset.inputs, dataset.references, agent.execute, deadlineMs, signal);
  return {
    id: crypto.randomUUID(),
    agentId: agent.id,
    agentVersion: agent.version,
    datasetVersion: dataset.version,
    startedAt,
    finishedAt: new Date().toISOString(),
    elapsedMs: performance.now() - started,
    usage: null,
    cost: null,
    outcome,
  };
}
