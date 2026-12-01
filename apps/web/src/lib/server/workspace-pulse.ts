import { z } from "zod";
import { diagnose, intakeSchema } from "@/lib/discovery/diagnostic";
import { assessCatalog } from "@/lib/discovery/recommendations";
import { restoreSnapshot } from "@/lib/store/pulse-persistence";
import { materializeWorkspaceCheckpoint, persistableWorkspaceCheckpoint } from "./workspace-checkpoint";
import { WorkspaceError } from "./workspace-session";

const diagnosisSchema = z.object({
  intake: intakeSchema.refine((intake) => intake.processes.every((process) => process.evidence === "synthetic")),
  approvedAt: z.iso.datetime().nullable(),
  revision: z.uuid(),
});

const inputSchema = z.object({
  expectedRevision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  diagnosis: diagnosisSchema.nullable(),
  pulse: z.record(z.string(), z.unknown()).nullable(),
}).strict();

export function buildWorkspaceCheckpoint(value: unknown) {
  const { expectedRevision, diagnosis, pulse } = inputSchema.parse(value);
  if (!diagnosis && !pulse) throw new WorkspaceError(400, "empty_checkpoint");

  const opportunities = diagnosis ? diagnose(diagnosis.intake) : [];
  if (diagnosis?.approvedAt && opportunities.some((opportunity) => opportunity.status === "clarify")) {
    throw new WorkspaceError(400, "checkpoint_needs_clarification");
  }
  const recommendations = diagnosis?.approvedAt ? opportunities.map((opportunity) => ({
    processId: opportunity.process.id,
    ...assessCatalog(opportunity),
  })) : [];

  const snapshot = pulse && restoreSnapshot({ ...pulse, hire: null, history: {} });
  if (pulse && !snapshot) throw new WorkspaceError(400, "invalid_pulse_checkpoint");
  const cycles = snapshot ? [snapshot] : [];
  if (cycles.some((cycle) => cycle.discovery && cycle.discovery.baselineEvidence !== "synthetic")) {
    throw new WorkspaceError(400, "synthetic_checkpoint_required");
  }
  const experiments = cycles.flatMap(({ discovery, trial }) => discovery && trial ? [{ discovery, trial }] : []);
  const reports = cycles.flatMap(({ report }) => report ? [report] : []);
  if (!diagnosis && !experiments.length) throw new WorkspaceError(400, "empty_checkpoint");

  const checkpoint = materializeWorkspaceCheckpoint({
    source: "synthetic_client",
    version: 1,
    diagnosis,
    opportunities,
    recommendations,
    experiments,
    reports,
  });
  if (!checkpoint) throw new WorkspaceError(400, "invalid_checkpoint");
  return { expectedRevision, checkpoint, persistable: persistableWorkspaceCheckpoint(checkpoint) };
}
