import assert from "node:assert/strict";
import test from "node:test";
import { executeDocumentRun } from "@/lib/agent-execution";
import { DOCUMENT_EXECUTOR_VERSION, getDocumentExecutor } from "@/lib/document-executor";
import { EVALUATION_INPUTS, EVALUATION_VERSION } from "@/lib/evaluation/document-cases";
import { EVALUATION_REFERENCES } from "@/lib/evaluation/document-references";
import { classificationMetrics } from "@/lib/evaluation/metrics";

const dataset = { version: EVALUATION_VERSION, inputs: EVALUATION_INPUTS, references: EVALUATION_REFERENCES };
const id = "doc-triage-prime";

test("independent evaluation compares rules v1 and v2 on the same edge case dataset", async (t) => {
  for (const version of ["local-rules-v1", DOCUMENT_EXECUTOR_VERSION]) {
    const execute = getDocumentExecutor(id, version);
    assert.ok(execute);
    const run = await executeDocumentRun({ agent: { id, version, execute }, dataset });
    assert.ok(run.outcome.ok);
    const metrics = classificationMetrics(run.outcome.results, dataset.references);
    assert.ok(metrics);
    t.diagnostic(JSON.stringify({ version, dataset: run.datasetVersion, ...metrics }));
    if (version === DOCUMENT_EXECUTOR_VERSION) {
      assert.ok(metrics.accuracy >= 0.875);
      assert.equal(metrics.criticalErrors, 0);
    }
  }
});

test("execution carries provenance, handles cancellation, and validates every case before calling an adapter", async () => {
  const controller = new AbortController();
  const started = executeDocumentRun({
    agent: { id, version: "test", execute: () => new Promise(() => {}) },
    dataset,
    signal: controller.signal,
  });
  controller.abort();
  const run = await started;
  assert.match(run.id, /^[a-f0-9-]+$/);
  assert.equal(run.agentVersion, "test");
  assert.equal(run.usage, null);
  assert.deepEqual(run.outcome, { ok: false, error: "interrupted" });

  const incomplete = await executeDocumentRun({
    agent: { id, version: "test", execute: () => assert.fail("unexpected execution") },
    dataset: { ...dataset, references: dataset.references.slice(0, -1) },
  });
  assert.deepEqual(incomplete.outcome, { ok: false, error: "invalid_output" });
});
