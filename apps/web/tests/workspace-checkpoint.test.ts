import assert from "node:assert/strict";
import test from "node:test";
import { parseIntake, diagnose } from "../src/lib/discovery/diagnostic";
import { syntheticIntake } from "../src/lib/discovery/example";
import { assessCatalog } from "../src/lib/discovery/recommendations";
import { materializeWorkspaceCheckpoint, persistableWorkspaceCheckpoint } from "../src/lib/server/workspace-checkpoint";

test("materialize replaces forged opportunities with diagnosis-derived values", () => {
  const parsed = parseIntake(syntheticIntake());
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  const diagnosis = { intake: parsed.data, approvedAt: null, revision: crypto.randomUUID() };
  const forged = materializeWorkspaceCheckpoint({
    source: "synthetic_client",
    version: 1,
    diagnosis,
    opportunities: [{ process: { id: "fake", name: "Inventado" }, status: "ready" }],
    recommendations: [{ processId: "fake", eligible: [{ agent: { id: "x", name: "Fake Agent" } }] }],
    experiments: [],
    reports: [],
  });
  assert.ok(forged);
  const expected = diagnose(diagnosis.intake);
  assert.equal(forged.opportunities?.length, expected.length);
  assert.notEqual((forged.opportunities?.[0] as { process: { name: string } }).process.name, "Inventado");
});

test("persistable payload omits derived catalog arrays", () => {
  const parsed = parseIntake(syntheticIntake());
  if (!parsed.success) return;
  const diagnosis = { intake: parsed.data, approvedAt: new Date().toISOString(), revision: crypto.randomUUID() };
  const opportunities = diagnose(diagnosis.intake);
  const recommendations = opportunities.map((o) => ({ processId: o.process.id, ...assessCatalog(o) }));
  const checkpoint = materializeWorkspaceCheckpoint({
    source: "synthetic_client",
    version: 1,
    diagnosis,
    opportunities,
    recommendations,
    experiments: [],
    reports: [],
  });
  assert.ok(checkpoint);
  const stored = persistableWorkspaceCheckpoint(checkpoint);
  assert.deepEqual(stored.opportunities, []);
  assert.deepEqual(stored.recommendations, []);
  assert.ok(stored.diagnosis);
});