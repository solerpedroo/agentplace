import assert from "node:assert/strict";
import test from "node:test";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { restoreSnapshot } from "@/lib/store/pulse-persistence";

const storage = new Map<string, string>();
let failedWrite = false;
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (failedWrite) throw new DOMException("Storage quota exceeded", "QuotaExceededError");
      storage.set(key, value);
    },
    removeItem: (key: string) => storage.delete(key),
  },
});
const { usePulseStore } = await import("@/lib/store/pulse-store");

const get = usePulseStore.getState;
const { discovery } = createDemoEvaluation("");
const workInput = {
  ...discovery,
  opportunityId: "conferencia-op-1",
  opportunityEvidence: "O operador mediu 2000 documentos/mês em amostra fictícia.",
};

test("trial transitions hold one active cycle, require review and archive prior evidence", async () => {
  get().reset();
  assert.equal(get().beginTrial({ ...workInput, sampleSize: 0 }), null);
  assert.equal(get().beginTrial({ ...workInput, agentId: "unknown" }), null);
  const job = get().beginTrial(workInput);
  assert.ok(job);
  assert.equal(job.status, "queued");
  assert.equal(get().beginTrial(workInput), null);
  await get().executeTrial("wrong-id");
  assert.equal(get().trial?.status, "queued");
  await Promise.all([get().executeTrial(job.id), get().executeTrial(job.id)]);
  const trial = get().trial;
  assert.ok(trial);
  assert.equal(trial.status, "needs_review");
  assert.equal(get().completeHumanReview(job.id), null);
  assert.ok(trial.results.every(({ elapsedMs }) => elapsedMs >= 0));
  for (const result of trial.results) {
    assert.ok(get().markCaseReviewed(job.id, result.caseId, result.matched ? {} : { correctedLabel: "financeiro" }));
  }
  const report = get().completeHumanReview(job.id);
  assert.ok(report);
  assert.equal(report.opportunityId, workInput.opportunityId);
  assert.equal(report.metrics.casesMatched, 11, "human correction does not modify original accuracy");
  assert.equal(get().completeHumanReview(job.id)?.id, report.id);
  assert.equal(get().requestHire("wrong-report", "Prosseguir"), null);
  assert.ok(get().requestHire(report.id, "Prosseguir com piloto"));
  assert.ok(get().beginTrial(workInput));
  assert.equal(get().history[job.id]?.report?.id, report.id);
  assert.equal(get().history[job.id]?.hire?.reportId, report.id);
  createDemoEvaluation("", "demo-manter");
  assert.notEqual(get().discovery?.id, "disc_demo-manter");
  get().reset();
});

test("a stale execution cannot write into a reset or new active trial", async () => {
  const prior = get().beginTrial(workInput);
  assert.ok(prior);
  const pending = get().executeTrial(prior.id);
  get().reset();
  const next = get().beginTrial(workInput);
  assert.ok(next);
  await pending;
  assert.equal(get().trial?.id, next.id);
  assert.equal(get().trial?.status, "queued");
  assert.equal(get().history[prior.id]?.trial?.status, "failed");
  get().reset();
});

test("critical review requires a reason and invalid snapshots cannot shadow methods", async () => {
  const job = get().beginTrial({ ...workInput, agentId: "paperflow-lite" });
  assert.ok(job);
  await get().executeTrial(job.id);
  const critical = get().trial?.results.find((result) => result.criticalError);
  assert.ok(critical);
  assert.equal(get().markCaseReviewed(job.id, critical.caseId, {}), false);
  assert.equal(get().markCaseReviewed(job.id, critical.caseId, { note: "Confirmada ausência de sinalização." }), true);
  const restored = restoreSnapshot({ ...get(), executeTrial: "injection", report: { recommendation: "hire" } });
  assert.ok(restored);
  assert.equal(Object.hasOwn(restored, "executeTrial"), false);
  assert.equal(restored.report, null);
  assert.equal(restored.trial?.id, job.id);
  assert.equal(restoreSnapshot({ history: "malformed" }), null);
  get().reset();
});

test("manager-defined critical findings are traceable and change the decision", async () => {
  const job = get().beginTrial(workInput);
  assert.ok(job);
  await get().executeTrial(job.id);
  const results = get().trial?.results;
  assert.ok(results);
  assert.equal(get().markCaseReviewed(job.id, results[0].caseId, { operatorCritical: true }), false);
  for (const [index, result] of results.entries()) {
    assert.equal(get().markCaseReviewed(job.id, result.caseId, index === 0
      ? { operatorCritical: true, note: "Critério do gestor confirmado no caso." } : {}), true);
  }
  const report = get().completeHumanReview(job.id);
  assert.ok(report);
  assert.equal(report.metrics.criticalErrors, 1);
  assert.equal(report.metrics.operatorCriticalErrors, 1);
  assert.equal(report.metrics.casesMatched, 11);
  assert.equal(report.recommendation, "adjust");
  const restored = restoreSnapshot(get());
  assert.equal(restored?.report?.metrics.criticalErrors, 1);
  assert.equal(restored?.report?.premises.agentPricePerUnit, get().discovery?.agentPricePerUnit);
  get().reset();
});

test("storage failure does not publish an unsaved result", async () => {
  failedWrite = true;
  assert.equal(get().beginTrial(workInput), null);
  assert.equal(get().trial, null);
  assert.match(get().storageIssue ?? "", /gravar o checkpoint/);
  failedWrite = false;
  const trial = get().beginTrial(workInput);
  assert.ok(trial);
  assert.equal(get().storageIssue, null);
  get().reset();
});
