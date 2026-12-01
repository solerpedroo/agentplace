import { intakeSchema, type Intake, type IntakeDraft, type OperationProcess } from "./diagnostic";
import { z } from "zod";

const key = "agentplace-diagnostic-v1";
const checkpointSchema = z.object({
  intake: intakeSchema,
  approvedAt: z.iso.datetime().nullable(),
  revision: z.uuid(),
});

export function readCheckpoint() {
  const raw = localStorage.getItem(key);
  if (raw === null) return null;
  try {
    return checkpointSchema.parse(JSON.parse(raw));
  } catch {
    throw new Error("Invalid diagnostic checkpoint.");
  }
}

function readCheckpointRevision() {
  const raw = localStorage.getItem(key);
  if (raw === null) return null;
  try {
    return checkpointSchema.parse(JSON.parse(raw)).revision;
  } catch {
    return null;
  }
}

export async function saveCheckpoint(intake: Intake, approvedAt: string | null, expectedRevision: string | null) {
  function save() {
    if (readCheckpointRevision() !== expectedRevision) {
      return null;
    }
    const checkpoint = { intake, approvedAt, revision: crypto.randomUUID() };
    localStorage.setItem(key, JSON.stringify(checkpoint));
    return checkpoint.revision;
  }
  return navigator.locks ? navigator.locks.request(key, save) : save();
}

function toProcessDraft(process: OperationProcess): IntakeDraft["processes"][number] {
  return {
    ...process,
    occurrences: String(process.occurrences),
    casesPerOccurrence: String(process.casesPerOccurrence),
    monthlyVolume: String(process.monthlyVolume),
    minutesPerCase: String(process.minutesPerCase),
    hourlyCost: String(process.hourlyCost),
    reworkPercent: String(process.reworkPercent),
    budgetMonthly: process.budgetMonthly === null ? "" : String(process.budgetMonthly),
  };
}

export function toDraft(intake: Intake): IntakeDraft {
  return { profile: intake.profile, processes: intake.processes.map(toProcessDraft) };
}
