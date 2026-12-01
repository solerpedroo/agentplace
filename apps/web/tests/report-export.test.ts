import test from "node:test";
import assert from "node:assert/strict";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { reportMetricsCsv } from "@/lib/reports/export";
test("csv export keeps raw metric values and neutralizes formula injection", () => {
  const { report } = createDemoEvaluation("2026-11-30T00:00:00.000Z");
  const toxic = { ...report, narrative: "=cmd|'/C calc'!A0" };
  const csv = reportMetricsCsv(toxic, { demo: true });
  assert.match(csv, new RegExp(`accuracy,${report.metrics.accuracy}`));
  assert.match(csv, /narrative,'=cmd/);
  assert.doesNotMatch(csv, /\n=cmd/);
});