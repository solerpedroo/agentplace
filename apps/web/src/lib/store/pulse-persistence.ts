import type { PersistStorage } from "zustand/middleware";
import { z } from "zod";
import { getAgent } from "@/lib/fixtures/agents";
import { DOCUMENT_DATASET_VERSION, SYNTHETIC_DOCUMENTS } from "@/lib/fixtures/documents";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import { buildReport, FINANCIAL_MODEL_VERSION } from "@/lib/metrics";
import { discoveryInputSchema, documentOutputSchema, SAMPLE_MAX, SAMPLE_MIN } from "@/lib/trial-contracts";
import { evaluateCase } from "@/lib/trial-evaluation";
import type { DiscoverySession, HireRequest, PulseReport, TrialJob } from "@/lib/types";

export type Cycle = {
  discovery: DiscoverySession | null;
  trial: TrialJob | null;
  report: PulseReport | null;
  hire: HireRequest | null;
};

export type PulseSnapshot = Cycle & { history: Record<string, Cycle> };

export const STORAGE_KEY = "agentplace-pulse-v2";
export const EMPTY_CYCLE: Cycle = { discovery: null, trial: null, report: null, hire: null };

const id = z.string().max(40).regex(/^(disc|trial|rep|hire)_[a-f0-9]{24}$/);
const date = z.iso.datetime();
const resultSchema = z.object({
  caseId: z.string().max(16),
  predictedLabel: documentOutputSchema.shape.label,
  flaggedForReview: z.boolean(),
  elapsedMs: z.number().min(0).max(3000),
  reviewed: z.boolean(),
  operatorNote: z.string().max(400).optional(),
  operatorCritical: z.boolean().optional(),
  correctedLabel: z.enum(["financeiro", "juridico", "operacoes"]).optional(),
});
const jobSchema = z.object({
  id,
  discoveryId: id,
  agentId: z.string().max(100),
  status: z.enum(["queued", "running", "needs_review", "completed", "failed"]),
  datasetVersion: z.string().max(40),
  executorVersion: z.string().max(40),
  execution: z.object({ id: z.uuid(), elapsedMs: z.number().nonnegative() }).optional(),
  documentIds: z.array(z.string().max(16)).min(SAMPLE_MIN).max(SAMPLE_MAX),
  results: z.array(resultSchema).max(SAMPLE_MAX),
  startedAt: date.optional(),
  finishedExecutionAt: date.optional(),
  completedAt: date.optional(),
  humanReviewed: z.boolean(),
  error: z.enum(["timeout", "invalid_output", "executor_failed", "interrupted"]).optional(),
});
const reportIdentitySchema = z.object({ id, trialId: id, createdAt: date, financialModel: z.literal(FINANCIAL_MODEL_VERSION) });
const hireSchema = z.object({
  id,
  reportId: id,
  agentId: z.string().max(100),
  status: z.literal("hire_requested"),
  createdAt: date,
  contactNote: z.string().trim().min(1).max(400),
});
const identity = z.object({ id, createdAt: date, agentPricePerUnit: z.number().nonnegative().max(100_000) });
const cycleEnvelope = z.object({
  discovery: z.unknown(),
  trial: z.unknown(),
  report: z.unknown(),
  hire: z.unknown(),
});
const snapshotEnvelope = cycleEnvelope.extend({ history: z.record(z.string(), cycleEnvelope) });

function restoreCycle(raw: z.infer<typeof cycleEnvelope>): Cycle {
  const parsedDiscovery = discoveryInputSchema.safeParse(raw.discovery);
  const storedIdentity = identity.safeParse(raw.discovery);
  if (!parsedDiscovery.success || !storedIdentity.success) return EMPTY_CYCLE;
  const discovery = { ...parsedDiscovery.data, ...storedIdentity.data };
  const agent = getAgent(discovery.agentId);
  if (!agent) return EMPTY_CYCLE;

  const parsedJob = jobSchema.safeParse(raw.trial);
  const job = parsedJob.data;
  const newCycle = { ...EMPTY_CYCLE, discovery };
  if (!job || job.discoveryId !== discovery.id || job.agentId !== agent.id ||
      job.datasetVersion !== DOCUMENT_DATASET_VERSION ||
      job.documentIds.length !== discovery.sampleSize ||
      job.documentIds.some((id, i) => SYNTHETIC_DOCUMENTS[i]?.id !== id)) return newCycle;

  const results = job.results.flatMap((saved) => {
    const reference = SAMPLE_CASES.find((sample) => sample.id === saved.caseId);
    if (!reference) return [];
    const scored = evaluateCase(reference, {
      label: saved.predictedLabel,
      flaggedForReview: saved.flaggedForReview,
    }, saved.elapsedMs);
    return [{
      ...scored,
      operatorNote: saved.operatorNote,
      operatorCritical: saved.operatorCritical,
      correctedLabel: saved.correctedLabel,
      reviewed: saved.reviewed && (!(scored.criticalError || saved.operatorCritical) || Boolean(saved.operatorNote?.trim())),
    }];
  });
  const evaluated = job.status === "needs_review" || job.status === "completed";
  if (evaluated && (results.length !== job.documentIds.length ||
      results.some((result, i) => result.caseId !== job.documentIds[i]))) return newCycle;
  const trial = { ...job, results: evaluated ? results : [] };

  const storedReport = reportIdentitySchema.safeParse(raw.report).data;
  const report = trial.status === "completed" && storedReport?.trialId === trial.id &&
    results.every((result) => result.reviewed)
    ? buildReport({ reportId: storedReport.id, trial, discovery, agent, createdAt: storedReport.createdAt })
    : null;
  if (trial.status === "completed" && !report) {
    return { ...newCycle, trial: { ...trial, status: "needs_review", humanReviewed: false, completedAt: undefined } };
  }
  const hire = hireSchema.safeParse(raw.hire).data;
  return {
    discovery,
    trial,
    report,
    hire: report?.recommendation === "hire" && hire?.reportId === report.id && hire.agentId === agent.id ? hire : null,
  };
}

export function restoreSnapshot(raw: unknown): PulseSnapshot | null {
  const snapshot = snapshotEnvelope.safeParse(raw).data;
  if (!snapshot) return null;
  const history = Object.fromEntries(
    Object.entries(snapshot.history).flatMap(([key, rawCycle]) => {
      const cycle = restoreCycle(rawCycle);
      return key === (cycle.trial?.id ?? cycle.discovery?.id) ? [[key, cycle]] : [];
    }),
  );
  return { ...restoreCycle(snapshot), history };
}

let observedSnapshot: string | null = null;

export function isPulseStorageCurrent() {
  try {
    return localStorage.getItem(STORAGE_KEY) === observedSnapshot;
  } catch {
    return true;
  }
}

export function savePulseSnapshot(state: PulseSnapshot): "stale" | "unavailable" | null {
  try {
    if (!isPulseStorageCurrent()) return "stale";
    const snapshot = JSON.stringify({ state, version: 0 });
    localStorage.setItem(STORAGE_KEY, snapshot);
    observedSnapshot = snapshot;
    return null;
  } catch {
    return "unavailable";
  }
}

export const pulseStorage: PersistStorage<PulseSnapshot> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name);
      observedSnapshot = raw;
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      const { state } = z.object({ state: z.unknown() }).parse(parsed);
      const restored = restoreSnapshot(state);
      return restored ? { state: restored } : null;
    } catch {
      return null;
    }
  },
  // O store grava a versão validada antes de publicar uma transição.
  setItem: () => {},
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
      observedSnapshot = null;
    } catch {
      // Armazenamento local pode estar indisponível em alguns perfis do navegador.
    }
  },
};
