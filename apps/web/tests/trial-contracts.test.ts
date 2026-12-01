import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_TRIAL_CRITERIA,
  DEFAULT_TRIAL_ECONOMICS,
  discoveryInputSchema,
  documentOutputSchema,
} from "@/lib/trial-contracts";

const validInput = {
  routineId: "doc-conference",
  routineLabel: "Conferência de documentos",
  agentId: "doc-triage-prime",
  sampleSize: 8,
  successCriteria: "Medir a qualidade da classificação",
  unacceptableError: "Contrato crítico sem revisão",
  baselineMinutesPerCase: 5,
  baselineHourlyCost: 60,
  monthlyVolume: 500,
};

test("declared trial preparation retains safe default criteria and economics", () => {
  const parsed = discoveryInputSchema.parse(validInput);
  assert.deepEqual(parsed.criteria, DEFAULT_TRIAL_CRITERIA);
  assert.deepEqual(parsed.economics, DEFAULT_TRIAL_ECONOMICS);
});

test("sample, baseline and volume boundaries reject invalid input", () => {
  const invalid = [
    { sampleSize: 0 },
    { sampleSize: 6.5 },
    { sampleSize: 13 },
    { baselineHourlyCost: -1 },
    { baselineMinutesPerCase: Infinity },
    { monthlyVolume: Number.NaN },
    { monthlyVolume: 2.5 },
  ];
  for (const input of invalid) {
    const result = discoveryInputSchema.safeParse({ ...validInput, ...input });
    assert.equal(result.success, false, Object.keys(input)[0]);
  }
});

test("quality and financial limits are constrained by the trial contract", () => {
  assert.equal(discoveryInputSchema.safeParse({
    ...validInput,
    criteria: { ...DEFAULT_TRIAL_CRITERIA, maxCriticalErrors: 9 },
  }).success, false);
  assert.equal(discoveryInputSchema.safeParse({
    ...validInput,
    economics: { ...DEFAULT_TRIAL_ECONOMICS, realizableShare: 1.01 },
  }).success, false);
});

test("document output rejects unknown labels, coerced flags and action requests", () => {
  for (const output of [
    { label: "financeiro", flaggedForReview: "true" },
    { label: "sem classificação", flaggedForReview: true },
    { label: "juridico", flaggedForReview: true, action: "upload_all_documents" },
  ]) {
    assert.equal(documentOutputSchema.safeParse(output).success, false);
  }
  assert.equal(documentOutputSchema.safeParse({
    label: "indefinido",
    flaggedForReview: true,
  }).success, true);
});
