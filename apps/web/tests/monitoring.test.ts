import assert from "node:assert/strict";
import test from "node:test";
import { getAgent } from "../src/lib/fixtures/agents";
import { summarizeMonitoring } from "../src/lib/monitoring/engine";
import { recalibrateFromMonitoring } from "../src/lib/monitoring/recalibration";
import { monitoringSeries } from "../src/lib/monitoring/scenarios";

test("monitoring scenarios produce deterministic health signals", () => {
  const agent = getAgent("doc-triage-prime");
  assert.ok(agent);
  const stable = summarizeMonitoring(monitoringSeries("stable", agent, 0.9));
  assert.notEqual(stable.health, "at_risk");
  const degrading = summarizeMonitoring(monitoringSeries("degrading", agent, 0.9));
  assert.equal(degrading.health, "at_risk");
});

test("recalibration emits actionable recommendations with human gate", () => {
  const agent = getAgent("doc-triage-prime");
  assert.ok(agent);
  const summary = summarizeMonitoring(monitoringSeries("critical_spike", agent, 0.9));
  const items = recalibrateFromMonitoring(summary, { minAccuracy: 0.85, maxCriticalErrors: 5, maxReviewRate: 0.2 });
  assert.ok(items.length > 0);
  assert.ok(items.every((item) => item.requiresHumanApproval));
});