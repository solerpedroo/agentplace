import { documentOutputSchema } from "@/lib/trial-contracts";
import type { DocumentExecutor, DocumentOutput } from "@/lib/document-executor";
import type { DocumentInput, SampleCase, TrialCaseResult, TrialJob } from "@/lib/types";

type ExecutionFailure = NonNullable<TrialJob["error"]>;
export const MAX_EXECUTION_MS = 3_000;

export function evaluateCase(
  reference: SampleCase,
  output: DocumentOutput,
  elapsedMs: number,
): TrialCaseResult {
  const matched = output.label === reference.expectedLabel;
  return {
    caseId: reference.id,
    predictedLabel: output.label,
    flaggedForReview: output.flaggedForReview,
    elapsedMs,
    matched,
    criticalError: reference.expectedCritical && (!matched || !output.flaggedForReview),
    reviewed: false,
  };
}

type ExecutionResult =
  | { ok: true; results: TrialCaseResult[] }
  | { ok: false; error: ExecutionFailure };

export async function evaluateTrial(
  inputs: readonly DocumentInput[],
  references: readonly SampleCase[],
  execute: DocumentExecutor,
  deadlineMs = MAX_EXECUTION_MS,
  signal?: AbortSignal,
): Promise<ExecutionResult> {
  if (signal?.aborted) return { ok: false, error: "interrupted" };
  const controller = new AbortController();
  const deadline = performance.now() + deadlineMs;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<ExecutionResult>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve({ ok: false, error: "timeout" });
    }, deadlineMs);
  });
  let cancel: () => void = () => {};
  const cancelled = new Promise<ExecutionResult>((resolve) => {
    cancel = () => {
      resolve({ ok: false, error: "interrupted" });
      controller.abort();
    };
    signal?.addEventListener("abort", cancel, { once: true });
  });

  async function process(): Promise<ExecutionResult> {
    const referenceIndex = new Map(references.map((reference) => [reference.id, reference]));
    if (!inputs.length || new Set(inputs.map(({ id }) => id)).size !== inputs.length
      || referenceIndex.size !== references.length || inputs.some(({ id }) => !referenceIndex.has(id))) {
      return { ok: false, error: "invalid_output" };
    }
    const results: TrialCaseResult[] = [];
    try {
      for (const input of inputs) {
        const reference = referenceIndex.get(input.id);
        if (!reference) return { ok: false, error: "invalid_output" };
        const started = performance.now();
        const raw = await execute(input.text, controller.signal);
        if (controller.signal.aborted || performance.now() >= deadline) {
          return { ok: false, error: "timeout" };
        }
        const output = documentOutputSchema.safeParse(raw);
        if (!output.success) return { ok: false, error: "invalid_output" };
        results.push(evaluateCase(reference, output.data, performance.now() - started));
      }
      return { ok: true, results };
    } catch {
      return { ok: false, error: controller.signal.aborted ? "timeout" : "executor_failed" };
    }
  }

  try {
    return await Promise.race([process(), timeout, cancelled]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}
