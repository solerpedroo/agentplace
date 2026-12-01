import { z } from "zod";

export const workspaceSchema = z.object({ id: z.uuid(), name: z.string().max(100), role: z.enum(["owner", "editor", "viewer"]) });

const opportunitySummary = z.object({
  process: z.object({ id: z.uuid(), name: z.string().max(100) }).passthrough(),
  status: z.enum(["ready", "clarify", "no_need", "not_viable"]),
}).passthrough();
const reportSummary = z.object({
  id: z.string().max(40),
  recommendation: z.enum(["hire", "adjust", "keep"]),
}).passthrough();
const candidateSummary = z.object({
  processId: z.uuid(),
  eligible: z.array(z.object({ agent: z.object({ name: z.string().max(100) }).passthrough() }).passthrough()).max(20),
}).passthrough();

export const workspaceStateSchema = z.object({
  revision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  updatedAt: z.string(),
  checkpoint: z.object({
    source: z.literal("synthetic_client"),
    version: z.literal(1),
    opportunities: z.array(opportunitySummary).max(6),
    recommendations: z.array(candidateSummary).max(6),
    experiments: z.array(z.unknown()).max(1),
    reports: z.array(reportSummary).max(1),
  }).passthrough().nullable(),
  activity: z.array(z.object({
    revision: z.number().int().nonnegative(),
    event: z.enum(["workspace_created", "synthetic_checkpoint_saved"]),
    createdAt: z.string(),
  })).max(20),
});
