import { transferableInterviewFields, type IntakeDraft, type IntakeInterviewEvidence } from "./diagnostic";
import type { InterviewState } from "@/lib/intelligence/interview";

type Field = IntakeInterviewEvidence["field"];

function turnLabel(state: InterviewState, evidenceId: string) {
  const index = state.turns.findIndex((turn) => turn.id === evidenceId);
  return index >= 0 ? `Registro ${index + 1}` : undefined;
}

function acceptedFact(state: InterviewState, field: Field): (IntakeInterviewEvidence & { value: string }) | undefined {
  const fact = state.facts[field];
  if (!fact || fact.origin === "inferred" || state.conflicts[field]) return;
  return {
    field,
    value: fact.value,
    evidenceId: fact.evidenceId,
    origin: fact.origin,
    turnLabel: turnLabel(state, fact.evidenceId),
  };
}

export function hasInterviewTransfer(state: InterviewState) {
  return transferableInterviewFields.some((field) => Boolean(acceptedFact(state, field)));
}

export function mergeInterviewDraft(draft: IntakeDraft, state: InterviewState): IntakeDraft {
  const [initial, ...remaining] = draft.processes;
  if (!initial) return draft;
  const evidence = new Map((initial.interviewEvidence ?? []).map((item) => [item.field, item]));

  function value(field: Field, current: string, limit?: number) {
    const accepted = current ? undefined : acceptedFact(state, field);
    if (!accepted) return current;
    evidence.set(field, {
      field,
      evidenceId: accepted.evidenceId,
      origin: accepted.origin,
      turnLabel: accepted.turnLabel,
    });
    return accepted.value.slice(0, limit);
  }

  const sector = value("sector", draft.profile.sector, 100);
  const first = {
    ...initial,
    name: value("process", initial.name, 100),
    description: value("process", initial.description, 500),
    monthlyVolume: value("monthlyVolume", initial.monthlyVolume),
    minutesPerCase: value("handlingMinutes", initial.minutesPerCase),
    reworkPercent: value("rework", initial.reworkPercent),
  };

  return {
    profile: { ...draft.profile, sector },
    processes: [{ ...first, interviewEvidence: evidence.size > 0 ? [...evidence.values()] : undefined }, ...remaining],
  };
}

export function removeInterviewTransferFields(draft: IntakeDraft, fields: Field[]): IntakeDraft {
  const [first, ...remaining] = draft.processes;
  if (!first?.interviewEvidence?.length || fields.length === 0) return draft;
  const drop = new Set<Field>(fields);
  const interviewEvidence = first.interviewEvidence.filter((item) => !drop.has(item.field));
  return {
    ...draft,
    processes: [{ ...first, interviewEvidence: interviewEvidence.length > 0 ? interviewEvidence : undefined }, ...remaining],
  };
}
