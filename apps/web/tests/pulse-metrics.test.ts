import assert from "node:assert/strict";
import test from "node:test";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { computeMetrics, recommendDecision } from "@/lib/metrics";

test("computed financial components have distinct labor, cash and 12-month units", () => {
  const { discovery, results } = createDemoEvaluation("");
  const metrics = computeMetrics({ results, discovery });
  assert.ok(metrics);
  assert.equal(metrics.casesMatched, 11);
  assert.equal(metrics.criticalErrors, 0);
  assert.equal(metrics.minutesSaved, 13_000);
  assert.equal(metrics.baselineCost, 20_000);
  assert.equal(metrics.agentCost, 4690);
  assert.equal(metrics.recurringMonthlyCost, 940);
  assert.equal(metrics.potentialMonthlySavings, 15_310);
  assert.equal(metrics.netMonthlySavings, 10_435);
  assert.equal(metrics.realizedMonthlySavings, null);
  assert.equal(metrics.initialInvestment, 2500);
  assert.equal(metrics.paybackDays, 8);
  assert.equal(metrics.annualRoi, (10_435 * 12 - 2500) / (940 * 12 + 2500));
  assert.equal(recommendDecision(metrics, { ...discovery.criteria, minAccuracy: 0.99 }), "adjust");
  assert.equal(recommendDecision(metrics, { ...discovery.criteria, minMonthlyNetSavings: 15_000 }), "adjust");
});

test("the three report outcomes come from observed local outputs and explicit assumptions", () => {
  assert.equal(createDemoEvaluation("", "demo").recommendation, "hire");
  const adjust = createDemoEvaluation("", "demo-ajustar");
  assert.equal(adjust.recommendation, "adjust");
  assert.ok(adjust.metrics.criticalErrors > 0);
  const keep = createDemoEvaluation("", "demo-manter");
  assert.equal(keep.recommendation, "keep");
  assert.ok(keep.metrics.netMonthlySavings < 0);
  assert.equal(keep.metrics.paybackDays, null);
});

test("empty evidence cannot produce a report, and increased staff time is not erased", () => {
  const { discovery, results } = createDemoEvaluation("");
  assert.equal(computeMetrics({ results: [], discovery }), null);
  const tracked = { ...discovery, economics: { ...discovery.economics, realizableShare: 0, humanMinutesPerCase: 10 } };
  const metrics = computeMetrics({ results, discovery: tracked });
  assert.ok(metrics);
  assert.equal(metrics.minutesSaved, -4000);
  assert.equal(metrics.netMonthlySavings, -5940);
});

test("a large initial investment blocks hiring even with positive monthly cash", () => {
  const { discovery, results } = createDemoEvaluation("");
  const guarded = { ...discovery, economics: { ...discovery.economics, initialInvestment: 500_000 } };
  const metrics = computeMetrics({ results, discovery: guarded });
  assert.ok(metrics);
  assert.ok(metrics.netMonthlySavings > 0);
  assert.ok(metrics.annualRoi != null && metrics.annualRoi < 0);
  assert.equal(recommendDecision(metrics, discovery.criteria), "adjust");
});
