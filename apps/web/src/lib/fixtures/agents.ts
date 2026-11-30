import type { CatalogAgent } from "@/lib/types";

export const CATALOG_AGENTS: CatalogAgent[] = [
  {
    id: "doc-triage-prime",
    name: "DocTriage Prime",
    vendor: "Northline AI",
    tagline: "Classifica e prioriza documentos com revisão humana embutida.",
    vertical: "document_triage",
    task: "Triagem e classificação de documentos operacionais (NF, contrato, comprovante).",
    pricePerUnit: 0.42,
    priceUnitLabel: "por documento",
    monthlyEstimate: 840,
    accuracyClaim: 0.94,
    knownFailureModes: [
      "PDFs escaneados com baixa resolução",
      "Documentos bilingues mistos",
    ],
    limits: [
      "Máx. 20 páginas por arquivo no trial",
      "Não assina nem envia e-mail",
      "Requer revisão humana em casos críticos",
    ],
    compatibility: ["PDF", "PNG", "JPG", "export CSV de decisões"],
    tier: "recommended",
    recommended: true,
  },
  {
    id: "paperflow-lite",
    name: "PaperFlow Lite",
    vendor: "Orbit Labs",
    tagline: "Opção econômica para volume alto com tolerância a erro.",
    vertical: "document_triage",
    task: "Classificação rápida de documentos com regras leves.",
    pricePerUnit: 0.18,
    priceUnitLabel: "por documento",
    monthlyEstimate: 360,
    accuracyClaim: 0.81,
    knownFailureModes: [
      "Confunde recibo com NF-e",
      "Erros críticos em anexos ilegíveis",
    ],
    limits: [
      "Sem detecção de criticidade nativa",
      "Suporte apenas a PDF textual",
    ],
    compatibility: ["PDF textual", "webhook de status"],
    tier: "budget",
  },
  {
    id: "clause-sentinel",
    name: "Clause Sentinel",
    vendor: "Lexa Partners",
    tagline: "Especialista em contratos — overkill para triagem genérica.",
    vertical: "document_triage",
    task: "Extração de cláusulas e flags de risco em contratos.",
    pricePerUnit: 1.15,
    priceUnitLabel: "por documento",
    monthlyEstimate: 2300,
    accuracyClaim: 0.97,
    knownFailureModes: ["Formulários simples (baixa utilidade)"],
    limits: [
      "Preço alto para rotina de triagem",
      "Onboarding jurídico do fornecedor",
    ],
    compatibility: ["DOCX", "PDF", "relatório de risco"],
    tier: "specialist",
  },
];

export function getAgent(id: string) {
  return CATALOG_AGENTS.find((a) => a.id === id);
}
