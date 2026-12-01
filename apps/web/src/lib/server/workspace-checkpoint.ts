import { z } from "zod";
import { diagnose, intakeSchema } from "@/lib/discovery/diagnostic";
import { assessCatalog } from "@/lib/discovery/recommendations";

const storedCheckpointSchema = z.object({
  source: z.literal("synthetic_client"),
  version: z.literal(1),
  diagnosis: z.object({
    intake: intakeSchema,
    approvedAt: z.iso.datetime().nullable(),
    revision: z.uuid(),
  }).nullable().optional(),
  opportunities: z.array(z.unknown()).optional(),
  recommendations: z.array(z.unknown()).optional(),
  experiments: z.array(z.unknown()),
  reports: z.array(z.unknown()),
});

export type StoredWorkspaceCheckpoint = z.infer<typeof storedCheckpointSchema>;

/** Recomputes catalog views from diagnosis so stored forgeries cannot mislead readers. */
export function materializeWorkspaceCheckpoint(raw: unknown): StoredWorkspaceCheckpoint | null {
  const parsed = storedCheckpointSchema.safeParse(raw);
  if (!parsed.success) return null;
  const { diagnosis, experiments, reports, source, version } = parsed.data;
  if (!diagnosis) {
    return { source, version, diagnosis: null, opportunities: [], recommendations: [], experiments, reports };
  }
  const opportunities = diagnose(diagnosis.intake);
  const recommendations = diagnosis.approvedAt
    ? opportunities.map((opportunity) => ({
        processId: opportunity.process.id,
        ...assessCatalog(opportunity),
      }))
    : [];
  return {
    source,
    version,
    diagnosis,
    opportunities,
    recommendations,
    experiments,
    reports,
  };
}

/** Payload persisted in PostgreSQL — derived arrays are stripped at the SQL boundary. */
export function persistableWorkspaceCheckpoint(checkpoint: StoredWorkspaceCheckpoint) {
  return {
    source: checkpoint.source,
    version: checkpoint.version,
    diagnosis: checkpoint.diagnosis,
    opportunities: [],
    recommendations: [],
    experiments: checkpoint.experiments,
    reports: checkpoint.reports,
  };
}