import type { DocumentLabel, SampleCase, TrialCaseResult } from "@/lib/types";

export function classificationMetrics(results: TrialCaseResult[], references: readonly SampleCase[]) {
  const byId = new Map(references.map((reference) => [reference.id, reference.expectedLabel]));
  if (!results.length || results.some(({ caseId }) => !byId.has(caseId))) return null;
  const labels: DocumentLabel[] = ["financeiro", "juridico", "operacoes", "indefinido"];
  const cases = results.map((result) => ({ ...result, expected: byId.get(result.caseId) }));
  const perLabel = labels.map((label) => {
    const predicted = cases.filter(({ predictedLabel }) => predictedLabel === label);
    const expected = cases.filter((item) => item.expected === label);
    const correct = predicted.filter((item) => item.expected === label).length;
    return {
      label,
      precision: predicted.length ? correct / predicted.length : null,
      recall: expected.length ? correct / expected.length : null,
    };
  });
  return {
    cases: cases.length,
    accuracy: cases.filter(({ expected, predictedLabel }) => expected === predictedLabel).length / cases.length,
    criticalErrors: cases.filter(({ criticalError }) => criticalError).length,
    flaggedForReview: cases.filter(({ flaggedForReview }) => flaggedForReview).length,
    perLabel,
  };
}
