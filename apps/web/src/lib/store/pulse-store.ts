"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { getAgent } from "@/lib/fixtures/agents";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import {
  buildFallbackNarrative,
  computeMetrics,
  recommendDecision,
  runAgentOnSample,
} from "@/lib/metrics";
import type {
  DiscoverySession,
  HireRequest,
  PulseReport,
  TrialJob,
} from "@/lib/types";

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

type PulseState = {
  demoMode: boolean;
  discovery: DiscoverySession | null;
  trial: TrialJob | null;
  report: PulseReport | null;
  hire: HireRequest | null;
  setDemoMode: (v: boolean) => void;
  createDiscovery: (
    input: Omit<DiscoverySession, "id" | "createdAt">,
  ) => DiscoverySession;
  startTrial: () => TrialJob | null;
  advanceTrialRunning: () => void;
  markCaseReviewed: (caseId: string, note?: string) => void;
  completeHumanReview: () => PulseReport | null;
  setNarrative: (text: string) => void;
  requestHire: (contactNote: string) => HireRequest | null;
  seedDemo: () => void;
  reset: () => void;
};

const empty = {
  demoMode: false,
  discovery: null as DiscoverySession | null,
  trial: null as TrialJob | null,
  report: null as PulseReport | null,
  hire: null as HireRequest | null,
};

export const usePulseStore = create<PulseState>()(
  persist(
    (set, get) => ({
      ...empty,

      setDemoMode: (v) => set({ demoMode: v }),

      createDiscovery: (input) => {
        const discovery: DiscoverySession = {
          ...input,
          id: uid("disc"),
          createdAt: new Date().toISOString(),
        };
        set({ discovery, trial: null, report: null, hire: null });
        return discovery;
      },

      startTrial: () => {
        const { discovery } = get();
        if (!discovery) return null;
        const samples = SAMPLE_CASES.slice(0, discovery.sampleSize);
        const results = runAgentOnSample(discovery.agentId, samples);
        const trial: TrialJob = {
          id: uid("trial"),
          discoveryId: discovery.id,
          agentId: discovery.agentId,
          status: "queued",
          results,
          humanReviewed: false,
        };
        set({ trial, report: null, hire: null });
        return trial;
      },

      advanceTrialRunning: () => {
        const { trial } = get();
        if (!trial) return;
        if (trial.status === "queued") {
          set({
            trial: {
              ...trial,
              status: "running",
              startedAt: new Date().toISOString(),
            },
          });
          return;
        }
        if (trial.status === "running") {
          set({ trial: { ...trial, status: "needs_review" } });
        }
      },

      markCaseReviewed: (caseId, note) => {
        const { trial } = get();
        if (!trial) return;
        set({
          trial: {
            ...trial,
            results: trial.results.map((r) =>
              r.caseId === caseId
                ? { ...r, reviewed: true, operatorNote: note }
                : r,
            ),
          },
        });
      },

      completeHumanReview: () => {
        const { discovery, trial } = get();
        if (!discovery || !trial) return null;
        const agent = getAgent(discovery.agentId);
        if (!agent) return null;

        const allReviewed = trial.results.every((r) => r.reviewed);
        if (!allReviewed) return null;

        const metrics = computeMetrics({
          results: trial.results,
          discovery,
          agent,
        });
        const recommendation = recommendDecision(metrics);
        const premises = {
          monthlyVolume: discovery.monthlyVolume,
          baselineMinutesPerCase: discovery.baselineMinutesPerCase,
          baselineHourlyCost: discovery.baselineHourlyCost,
          agentPricePerUnit: agent.pricePerUnit,
        };
        const report: PulseReport = {
          id: uid("rep"),
          trialId: trial.id,
          discoveryId: discovery.id,
          agentId: agent.id,
          metrics,
          premises,
          recommendation,
          narrative: buildFallbackNarrative({
            agentName: agent.name,
            metrics,
            recommendation,
            premises,
          }),
          createdAt: new Date().toISOString(),
        };

        set({
          trial: {
            ...trial,
            status: "completed",
            completedAt: new Date().toISOString(),
            humanReviewed: true,
          },
          report,
        });
        return report;
      },

      setNarrative: (text) => {
        const { report } = get();
        if (!report) return;
        set({ report: { ...report, narrative: text } });
      },

      requestHire: (contactNote) => {
        const { report } = get();
        if (!report) return null;
        const hire: HireRequest = {
          id: uid("hire"),
          reportId: report.id,
          agentId: report.agentId,
          status: "hire_requested",
          createdAt: new Date().toISOString(),
          contactNote,
        };
        set({ hire });
        return hire;
      },

      seedDemo: () => {
        const { agent, discovery, results, metrics, recommendation } = createDemoEvaluation(new Date().toISOString());
        const trial: TrialJob = {
          id: "trial_demo",
          discoveryId: discovery.id,
          agentId: agent.id,
          status: "completed",
          results,
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          humanReviewed: true,
        };
        const premises = {
          monthlyVolume: discovery.monthlyVolume,
          baselineMinutesPerCase: discovery.baselineMinutesPerCase,
          baselineHourlyCost: discovery.baselineHourlyCost,
          agentPricePerUnit: agent.pricePerUnit,
        };
        const report: PulseReport = {
          id: "rep_demo",
          trialId: trial.id,
          discoveryId: discovery.id,
          agentId: agent.id,
          metrics,
          premises,
          recommendation,
          narrative: buildFallbackNarrative({
            agentName: agent.name,
            metrics,
            recommendation,
            premises,
          }),
          createdAt: new Date().toISOString(),
        };
        set({
          demoMode: true,
          discovery,
          trial,
          report,
          hire: null,
        });
      },

      reset: () => set({ ...empty }),
    }),
    { name: "agentplace-pulse-v1" },
  ),
);
