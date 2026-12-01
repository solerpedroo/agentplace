import assert from "node:assert/strict";
import test from "node:test";
import { newProcess, type IntakeDraft } from "../src/lib/discovery/diagnostic";
import { hasInterviewTransfer, mergeInterviewDraft, removeInterviewTransferFields } from "../src/lib/discovery/interview-draft";
import { advanceInterview, emptyInterview, reviewInterview } from "../src/lib/intelligence/interview";

const blankDraft = (): IntakeDraft => ({
  profile: { sector: "", team: "", objective: "" },
  processes: [newProcess(), newProcess()],
});

test("interview transfer preserves manually entered fields and other routines", () => {
  const blank = blankDraft();
  const draft = {
    ...blank,
    profile: { ...blank.profile, sector: "Setor revisado manualmente" },
    processes: [{ ...blank.processes[0], name: "Conferência mensal" }, blank.processes[1]],
  };
  const interview = advanceInterview(emptyInterview(), "Somos um escritório contábil. Precisamos conferir documentos. São 300 casos por mês e 15 minutos por caso.");
  assert.equal(hasInterviewTransfer(interview), true);
  const result = mergeInterviewDraft(draft, interview);
  assert.equal(result.profile.sector, "Setor revisado manualmente");
  assert.equal(result.processes[0].name, "Conferência mensal");
  assert.equal(result.processes[0].monthlyVolume, "300");
  assert.equal(result.processes[0].minutesPerCase, "15");
  assert.equal(result.processes[0].hourlyCost, "");
  assert.equal(result.processes[0].supervision, false);
  assert.equal(result.processes[1], draft.processes[1]);
  const linked = result.processes[0].interviewEvidence ?? [];
  assert.ok(linked.some(({ field, origin }) => field === "monthlyVolume" && origin === "declared"));
  assert.ok(linked.every(({ evidenceId }) => /^[0-9a-f-]{36}$/u.test(evidenceId)));
});

test("interview transfer excludes divergent and inferred values until reviewed", () => {
  const state = advanceInterview(emptyInterview(), "Conferir documentos ocupa 12 minutos por caso e são 500 casos por mês.", {
    claims: [{ field: "sector", quote: "Conferir documentos" }],
  });
  const conflict = advanceInterview(state, "Na verdade são 650 casos por mês.");
  const pending = mergeInterviewDraft(blankDraft(), conflict);
  assert.equal(pending.profile.sector, "");
  assert.equal(pending.processes[0].monthlyVolume, "");
  const reviewed = reviewInterview(conflict, "monthlyVolume", "650");
  const merged = mergeInterviewDraft(blankDraft(), reviewed);
  assert.equal(merged.processes[0].monthlyVolume, "650");
  assert.deepEqual(merged.processes[0].interviewEvidence?.find(({ field }) => field === "monthlyVolume"), {
    field: "monthlyVolume",
    evidenceId: reviewed.facts.monthlyVolume?.evidenceId,
    origin: "confirmed",
    turnLabel: merged.processes[0].interviewEvidence?.find(({ field }) => field === "monthlyVolume")?.turnLabel,
  });
});

test("manual edits remove interview provenance for touched fields", () => {
  const interview = advanceInterview(emptyInterview(), "Somos contabilidade. São 400 casos por mês com 8 minutos por caso.");
  const merged = mergeInterviewDraft(blankDraft(), interview);
  assert.ok(merged.processes[0].interviewEvidence?.length);
  const edited = removeInterviewTransferFields(merged, ["monthlyVolume"]);
  assert.equal(edited.processes[0].interviewEvidence?.some(({ field }) => field === "monthlyVolume") ?? false, false);
});
