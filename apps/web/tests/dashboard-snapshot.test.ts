import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { buildOperationalDashboard } from "@/lib/operations/dashboard-snapshot";

describe("buildOperationalDashboard", () => {
  it("guides empty work session to demo story", () => {
    const dashboard = buildOperationalDashboard(
      { discovery: null, trial: null, report: null, hire: null, history: {} },
      [],
      "stable",
      null,
    );
    assert.equal(dashboard.source, "empty");
    assert.equal(dashboard.nextAction.href, "/demo/story");
  });

  it("surfaces investment when real report exists", () => {
    const { discovery, report } = createDemoEvaluation("2026-11-30T00:00:00.000Z");
    const dashboard = buildOperationalDashboard(
      {
        discovery: { ...discovery, id: "disc_work123456789012345678901" },
        trial: null,
        report: { ...report, id: "rep_work123456789012345678901", discoveryId: "disc_work123456789012345678901" },
        hire: null,
        history: {},
      },
      [],
      "stable",
      null,
    );
    assert.equal(dashboard.source, "work_session");
    assert.ok(dashboard.projectedReturnMonthly);
    assert.match(dashboard.nextAction.href, /hire|trials|monitoring/);
  });
});