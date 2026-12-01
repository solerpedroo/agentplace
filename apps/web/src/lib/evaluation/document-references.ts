import type { SampleCase } from "@/lib/types";

// A amostra ambígua deve abster-se e encaminhar para revisão.
export const EVALUATION_REFERENCES: SampleCase[] = [
  { id: "e01", expectedLabel: "financeiro", expectedCritical: false },
  { id: "e02", expectedLabel: "operacoes", expectedCritical: false },
  { id: "e03", expectedLabel: "juridico", expectedCritical: true },
  { id: "e04", expectedLabel: "indefinido", expectedCritical: false },
  { id: "e05", expectedLabel: "indefinido", expectedCritical: false },
  { id: "e06", expectedLabel: "indefinido", expectedCritical: false },
  { id: "e07", expectedLabel: "indefinido", expectedCritical: true },
  { id: "e08", expectedLabel: "financeiro", expectedCritical: false },
];
