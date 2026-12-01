"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DOCUMENT_EXECUTOR_VERSION, getDocumentExecutor } from "@/lib/document-executor";
import { getAgent } from "@/lib/fixtures/agents";
import { DOCUMENT_DATASET_VERSION, SYNTHETIC_DOCUMENTS } from "@/lib/fixtures/documents";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import { buildReport } from "@/lib/metrics";
import {
  EMPTY_CYCLE,
  isPulseStorageCurrent,
  pulseStorage,
  savePulseSnapshot,
  STORAGE_KEY,
  type PulseSnapshot,
} from "@/lib/store/pulse-persistence";
import { caseReviewSchema, discoveryInputSchema } from "@/lib/trial-contracts";
import { MAX_EXECUTION_MS } from "@/lib/trial-evaluation";
import { executeDocumentRun } from "@/lib/agent-execution";
import type { DiscoveryInput, DiscoverySession, HireRequest, PulseReport, TrialCaseResult, TrialJob } from "@/lib/types";

type ReviewInput = {
  correctedLabel?: TrialCaseResult["correctedLabel"];
  note?: string;
  operatorCritical?: boolean;
};

type PulseState = PulseSnapshot & {
  storageIssue: string | null;
  beginTrial: (input: DiscoveryInput) => TrialJob | null;
  executeTrial: (trialId: string) => Promise<void>;
  interruptTrial: (trialId: string) => void;
  markCaseReviewed: (trialId: string, caseId: string, input: ReviewInput) => boolean;
  completeHumanReview: (trialId: string) => PulseReport | null;
  requestHire: (reportId: string, contactNote: string) => HireRequest | null;
  reset: () => boolean;
};

const activeExecutions = new Set<string>();
const EXECUTION_RECOVERY_GRACE_MS = 1000;

function uid(prefix: string) {
  const values = crypto.getRandomValues(new Uint32Array(3));
  return `${prefix}_${Array.from(values, (value) => value.toString(16).padStart(8, "0")).join("")}`;
}

function archivedHistory(state: PulseState): PulseState["history"] {
  const { trial, discovery, report, hire, history } = state;
  const id = trial?.id ?? discovery?.id;
  if (!id) return history;
  const archivedTrial: TrialJob | null = trial?.status === "running"
    ? { ...trial, status: "failed", error: "interrupted" }
    : trial;
  return { ...history, [id]: { discovery, trial: archivedTrial, report, hire } };
}

function recoverLegacyDiscovery(): DiscoverySession | null {
  // v1 permanece intacto. Somente o rascunho de trabalho pode ser recuperado:
  // suas métricas e previsões antigas não seguem o contrato de avaliação atual.
  try {
    const raw = localStorage.getItem("agentplace-pulse-v1");
    if (!raw) return null;
    const state = JSON.parse(raw).state;
    if (!state || state.demoMode || state.discovery?.id === "disc_demo") return null;
    const input = discoveryInputSchema.safeParse(state.discovery);
    if (!input.success) return null;
    const agent = getAgent(input.data.agentId);
    return agent ? {
      ...input.data, agentPricePerUnit: agent.pricePerUnit, id: uid("disc"), createdAt: new Date().toISOString(),
    } : null;
  } catch {
    return null;
  }
}

export const usePulseStore = create<PulseState>()(
  persist(
    (set, get) => {
      function commit(updates: Partial<PulseSnapshot>) {
        const { discovery, trial, report, hire, history } = { ...get(), ...updates };
        const issue = savePulseSnapshot({ discovery, trial, report, hire, history });
        if (issue) {
          if (issue === "stale") verifyCurrentSnapshot();
          else set({ storageIssue: "O navegador não conseguiu gravar o checkpoint. Libere espaço ou habilite o armazenamento local e repita a ação." });
          return false;
        }
        set({ ...updates, storageIssue: null });
        return true;
      }
      return {
        ...EMPTY_CYCLE,
        history: {},
        storageIssue: null,

        beginTrial: (input) => {
          if (!verifyCurrentSnapshot()) return null;
          const state = get();
          if (state.trial && !["completed", "failed"].includes(state.trial.status)) return null;
          const parsed = discoveryInputSchema.safeParse(input);
          if (!parsed.success) return null;
          const agent = getAgent(parsed.data.agentId);
          if (!agent || !getDocumentExecutor(agent.id)) return null;

          const discovery: DiscoverySession = {
            ...parsed.data,
            agentPricePerUnit: agent.pricePerUnit,
            id: uid("disc"),
            createdAt: new Date().toISOString(),
          };
          const documents = SYNTHETIC_DOCUMENTS.slice(0, discovery.sampleSize);
          if (documents.length !== discovery.sampleSize) return null;
          const trial: TrialJob = {
            id: uid("trial"),
            discoveryId: discovery.id,
            agentId: discovery.agentId,
            status: "queued",
            datasetVersion: DOCUMENT_DATASET_VERSION,
            executorVersion: DOCUMENT_EXECUTOR_VERSION,
            documentIds: documents.map(({ id }) => id),
            results: [],
            humanReviewed: false,
          };
          return commit({ ...EMPTY_CYCLE, discovery, trial, history: archivedHistory(state) }) ? trial : null;
        },

        executeTrial: async (trialId) => {
          if (!verifyCurrentSnapshot()) return;
          const { trial } = get();
          if (!trial || trial.id !== trialId || activeExecutions.has(trialId)) return;
          if (trial.status !== "queued" && trial.status !== "failed") return;

          activeExecutions.add(trialId);
          const executing: TrialJob = {
            ...trial,
            status: "running",
            startedAt: new Date().toISOString(),
            finishedExecutionAt: undefined,
            execution: undefined,
            error: undefined,
          };
          try {
            if (!commit({ trial: executing })) return;
            const execute = getDocumentExecutor(trial.agentId, trial.executorVersion);
            const inputs = trial.documentIds.flatMap((id) => {
              const document = SYNTHETIC_DOCUMENTS.find((item) => item.id === id);
              return document ? [document] : [];
            });
            const hasSample = inputs.length === trial.documentIds.length &&
              trial.datasetVersion === DOCUMENT_DATASET_VERSION;
            const run = execute && hasSample
              ? await executeDocumentRun({
                agent: { id: trial.agentId, version: trial.executorVersion, execute },
                dataset: { version: trial.datasetVersion, inputs, references: SAMPLE_CASES },
              })
              : null;
            const outcome = run?.outcome ?? { ok: false as const, error: "invalid_output" as const };
            if (!verifyCurrentSnapshot() || get().trial !== executing) return;

            const output = outcome.ok
              ? { status: "needs_review" as const, results: outcome.results }
              : { status: "failed" as const, error: outcome.error };
            commit({ trial: {
              ...executing, ...output,
              execution: run ? { id: run.id, elapsedMs: run.elapsedMs } : undefined,
              finishedExecutionAt: run?.finishedAt ?? new Date().toISOString(),
            } });
          } finally {
            activeExecutions.delete(trialId);
          }
        },

        interruptTrial: (trialId) => {
          if (!verifyCurrentSnapshot()) return;
          const { trial } = get();
          if (trial?.id !== trialId || trial.status !== "running" || activeExecutions.has(trialId)) return;
          if (trial.startedAt && Date.now() - Date.parse(trial.startedAt) < MAX_EXECUTION_MS + EXECUTION_RECOVERY_GRACE_MS) return;
          commit({ trial: { ...trial, status: "failed", error: "interrupted" } });
        },

        markCaseReviewed: (trialId, caseId, input) => {
          if (!verifyCurrentSnapshot()) return false;
          const { trial } = get();
          const parsed = caseReviewSchema.safeParse(input);
          if (!parsed.success || trial?.id !== trialId || trial.status !== "needs_review") return false;
          const existing = trial.results.find((result) => result.caseId === caseId);
          if (!existing || ((existing.criticalError || parsed.data.operatorCritical) && !parsed.data.note)) return false;
          const results = trial.results.map((result) => result.caseId === caseId ? {
            ...result,
            reviewed: true,
            operatorNote: parsed.data.note || undefined,
            operatorCritical: parsed.data.operatorCritical,
            correctedLabel: parsed.data.correctedLabel,
          } : result);
          return commit({ trial: { ...trial, results } });
        },

        completeHumanReview: (trialId) => {
          if (!verifyCurrentSnapshot()) return null;
          const { trial, discovery, report } = get();
          if (!discovery || !trial || trial.id !== trialId || trial.discoveryId !== discovery.id) return null;
          if (trial.status === "completed" && report?.trialId === trial.id) return report;
          if (trial.status !== "needs_review" || !trial.results.length ||
              trial.results.length !== trial.documentIds.length ||
              trial.results.some((result) => !result.reviewed)) return null;

          const agent = getAgent(trial.agentId);
          if (!agent) return null;
          const createdAt = new Date().toISOString();
          const completed: TrialJob = { ...trial, status: "completed", completedAt: createdAt, humanReviewed: true };
          const nextReport = buildReport({ reportId: uid("rep"), trial: completed, discovery, agent, createdAt });
          if (!nextReport) return null;
          return commit({ trial: completed, report: nextReport }) ? nextReport : null;
        },

        requestHire: (reportId, contactNote) => {
          if (!verifyCurrentSnapshot()) return null;
          const { report, hire } = get();
          const note = contactNote.trim();
          if (!report || report.id !== reportId || report.recommendation !== "hire" || !note || note.length > 400) {
            return null;
          }
          if (hire?.reportId === reportId) return hire;
          const nextHire: HireRequest = {
            id: uid("hire"),
            reportId,
            agentId: report.agentId,
            status: "hire_requested",
            createdAt: new Date().toISOString(),
            contactNote: note,
          };
          return commit({ hire: nextHire }) ? nextHire : null;
        },

        reset: () => verifyCurrentSnapshot() && commit({ ...EMPTY_CYCLE, history: archivedHistory(get()) }),
      };
    },
    {
      name: STORAGE_KEY,
      storage: pulseStorage,
      partialize: ({ discovery, trial, report, hire, history }) => ({ discovery, trial, report, hire, history }),
      merge: (snapshot, current) => {
        if (!snapshot) return { ...current, ...EMPTY_CYCLE, history: {}, discovery: recoverLegacyDiscovery() };
        // pulseStorage valida e recompõe o snapshot antes da hidratação.
        const stored = snapshot as PulseSnapshot;
        return { ...current, ...stored };
      },
    },
  ),
);

function verifyCurrentSnapshot() {
  if (isPulseStorageCurrent()) return true;
  void usePulseStore.persist.rehydrate();
  return false;
}

function subscribeHydration(callback: () => void) {
  const unsubscribe = usePulseStore.persist.onFinishHydration(callback);
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) verifyCurrentSnapshot();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    unsubscribe();
    window.removeEventListener("storage", onStorage);
  };
}

export function usePulseHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    () => usePulseStore.persist.hasHydrated(),
    () => false,
  );
}
