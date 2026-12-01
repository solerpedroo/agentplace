import { z } from "zod";
import type { TrialCriteria, TrialEconomics } from "@/lib/types";

export const SAMPLE_MIN = 6;
export const SAMPLE_MAX = 12;

export const DEFAULT_TRIAL_CRITERIA: TrialCriteria = {
  minAccuracy: 0.9,
  maxCriticalErrors: 0,
  minMonthlyNetSavings: 0,
};

export const DEFAULT_TRIAL_ECONOMICS: TrialEconomics = {
  recurringMonthlyCost: 0,
  initialInvestment: 0,
  realizableShare: 0,
  humanMinutesPerCase: 1,
};

export const trialCriteriaSchema = z.object({
  minAccuracy: z.number().min(0.5).max(1),
  maxCriticalErrors: z.int().min(0).max(SAMPLE_MAX),
  minMonthlyNetSavings: z.number().min(0).max(10_000_000),
});

export const trialEconomicsSchema = z.object({
  recurringMonthlyCost: z.number().min(0).max(10_000_000),
  initialInvestment: z.number().min(0).max(100_000_000),
  realizableShare: z.number().min(0).max(1),
  humanMinutesPerCase: z.number().min(0.1).max(480),
});

export const discoveryInputSchema = z.object({
  routineId: z.string().trim().min(1).max(100),
  routineLabel: z.string().trim().min(1).max(160),
  agentId: z.string().trim().min(1).max(100),
  sampleSize: z.int().min(SAMPLE_MIN).max(SAMPLE_MAX),
  successCriteria: z.string().trim().min(1).max(500),
  unacceptableError: z.string().trim().min(1).max(500),
  baselineMinutesPerCase: z.number().positive().max(480),
  baselineHourlyCost: z.number().min(0).max(100_000),
  monthlyVolume: z.int().min(1).max(1_000_000),
  opportunityId: z.string().trim().min(1).max(100).optional(),
  opportunityEvidence: z.string().trim().min(1).max(400).optional(),
  baselineEvidence: z.enum(["declared", "observed", "synthetic"]).optional(),
  criteria: trialCriteriaSchema.default(DEFAULT_TRIAL_CRITERIA),
  economics: trialEconomicsSchema.default(DEFAULT_TRIAL_ECONOMICS),
}).refine((input) => input.criteria.maxCriticalErrors <= input.sampleSize, {
  path: ["criteria", "maxCriticalErrors"],
  message: "O limite de erros críticos precisa caber na amostra.",
});

export const documentOutputSchema = z.object({
  label: z.enum(["financeiro", "juridico", "operacoes", "indefinido"]),
  flaggedForReview: z.boolean(),
}).strict();

export const caseReviewSchema = z.object({
  correctedLabel: z.enum(["financeiro", "juridico", "operacoes"]).optional(),
  operatorCritical: z.boolean().optional(),
  note: z.string().trim().max(400).optional(),
});
