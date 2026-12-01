import type { SampleCase } from "@/lib/types";

/** Gabarito independente, usado somente após o executor produzir uma saída. */
export const SAMPLE_CASES: SampleCase[] = [
  { id: "c01", expectedLabel: "financeiro", expectedCritical: false },
  { id: "c02", expectedLabel: "juridico", expectedCritical: true },
  { id: "c03", expectedLabel: "financeiro", expectedCritical: false },
  { id: "c04", expectedLabel: "financeiro", expectedCritical: false },
  { id: "c05", expectedLabel: "juridico", expectedCritical: true },
  { id: "c06", expectedLabel: "operacoes", expectedCritical: false },
  { id: "c07", expectedLabel: "financeiro", expectedCritical: false },
  { id: "c08", expectedLabel: "juridico", expectedCritical: true },
  { id: "c09", expectedLabel: "operacoes", expectedCritical: false },
  { id: "c10", expectedLabel: "financeiro", expectedCritical: false },
  { id: "c11", expectedLabel: "juridico", expectedCritical: true },
  { id: "c12", expectedLabel: "operacoes", expectedCritical: false },
];
