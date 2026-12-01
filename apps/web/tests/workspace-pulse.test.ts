import assert from "node:assert/strict";
import test from "node:test";
import { parseIntake } from "../src/lib/discovery/diagnostic";
import { syntheticIntake } from "../src/lib/discovery/example";
import { buildWorkspaceCheckpoint } from "../src/lib/server/workspace-pulse";

test("workspace checkpoint accepts only explicitly selected synthetic payloads without trial history", () => {
  const parsed = parseIntake(syntheticIntake());
  assert.equal(parsed.success, true);
  if (!parsed.success) return;

  const pulse = {
    discovery: {
      id: "disc_0123456789abcdef01234567",
      createdAt: "2026-11-30T12:00:00.000Z",
      agentPricePerUnit: 1200,
      routineLabel: "Conferência documental",
      baselineEvidence: "synthetic",
      agentId: "pulse-document-classifier",
    },
    trial: null,
    report: null,
    hire: null,
    history: { archived: { discovery: { baselineEvidence: "observed" }, trial: null, report: null, hire: null } },
  };

  const { checkpoint } = buildWorkspaceCheckpoint({
    expectedRevision: 0,
    diagnosis: { intake: parsed.data, approvedAt: null, revision: crypto.randomUUID() },
    pulse,
  });

  assert.equal(checkpoint.source, "synthetic_client");
  assert.equal(checkpoint.experiments.length, 0);
  assert.ok(!JSON.stringify(checkpoint).includes("archived"));
});

test("workspace checkpoint rejects payloads when nothing is selected", () => {
  assert.throws(() => buildWorkspaceCheckpoint({ expectedRevision: 0, diagnosis: null, pulse: null }));
});