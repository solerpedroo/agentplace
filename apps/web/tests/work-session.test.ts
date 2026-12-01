import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { buildOperationalDashboard } from "@/lib/operations/dashboard-snapshot";
import { hasActiveWorkSession, monthlyInvestmentEstimate, resolveReportById } from "@/lib/operations/work-session";
import type { FleetAgentRecord } from "@/lib/types";

describe("work session isolation", () => {
  it("treats demo pulse snapshot as empty work session", () => {
    const { discovery, report } = createDemoEvaluation("2026-11-30T00:00:00.000Z");
    const pulse = { discovery, trial: null, report, hire: null, history: {} };
    assert.equal(hasActiveWorkSession(pulse, []), false);
    const dashboard = buildOperationalDashboard(pulse, [], "stable", null);
    assert.equal(dashboard.source, "empty");
    assert.equal(dashboard.activeAgents, 0);
  });

  it("does not count hire_requested as active agents", () => {
    const fleet: FleetAgentRecord[] = [
      {
        id: "fleet-1",
        agentId: "doc-triage-prime",
        status: "hire_requested",
        routineLabel: "Triagem",
        createdAt: "2026-11-30T00:00:00.000Z",
        updatedAt: "2026-11-30T00:00:00.000Z",
        reportId: "rep_work123456789012345678901",
        monthlyEstimate: 1000,
        events: [],
      },
    ];
    const dashboard = buildOperationalDashboard(
      { discovery: null, trial: null, report: null, hire: null, history: {} },
      fleet,
      "stable",
      null,
    );
    assert.equal(dashboard.activeAgents, 0);
    assert.equal(dashboard.pendingActivations, 1);
  });

  it("avoids double-counting recurring cost in investment", () => {
    const { discovery, report } = createDemoEvaluation("2026-11-30T00:00:00.000Z");
    const workReport = { ...report, id: "rep_work123456789012345678901" };
    const workDiscovery = { ...discovery, id: "disc_work123456789012345678901" };
    const pulse = { discovery: workDiscovery, trial: null, report: workReport, hire: null, history: {} };
    assert.equal(monthlyInvestmentEstimate(pulse), workReport.metrics.agentCost);
    assert.notEqual(monthlyInvestmentEstimate(pulse), workReport.metrics.agentCost + workReport.metrics.recurringMonthlyCost);
  });

  it("resolves report from pulse history by report id", () => {
    const { report } = createDemoEvaluation("2026-11-30T00:00:00.000Z");
    const workReport = {
      ...report,
      id: "rep_work123456789012345678901",
      discoveryId: "disc_work123456789012345678901",
      agentId: "doc-triage-prime",
    };
    const pulse = {
      discovery: null,
      trial: null,
      report: null,
      hire: null,
      history: { trial_x: { discovery: null, trial: null, report: workReport, hire: null } },
    };
    assert.equal(resolveReportById(pulse, workReport.id)?.metrics.accuracy, workReport.metrics.accuracy);
  });
});