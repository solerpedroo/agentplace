import type { DocumentLabel } from "@/lib/types";

export const DOCUMENT_EXECUTOR_VERSION = "local-rules-v2";
const LEGACY_EXECUTOR_VERSION = "local-rules-v1";

export type DocumentOutput = { label: DocumentLabel; flaggedForReview: boolean };
export type DocumentExecutor = (
  text: string,
  signal: AbortSignal,
) => unknown | Promise<unknown>;

const profiles: Record<string, { legal: RegExp; finance: RegExp; operations: RegExp; reviewLegal: boolean }> = {
  "doc-triage-prime": {
    legal: /\b(contrat[ou]|contratual|procuracao|nda|confidencialidade)\b/,
    finance: /\b(nota fiscal|nf-e|pix|pagamento|boleto|invoice|recibo)\b/,
    operations: /\b(ordem de servico|checklist|visita tecnica|inspecao)\b/,
    reviewLegal: true,
  },
  "paperflow-lite": {
    legal: /\b(contrato|contratual|procuracao|nda)\b/,
    finance: /\b(nota fiscal|pix|boleto)\b/,
    operations: /\b(ordem de servico|checklist)\b/,
    reviewLegal: false,
  },
  "clause-sentinel": {
    legal: /\b(contrato|clausula|procuracao|nda|confidencialidade)\b/,
    finance: /\b(nota fiscal|pagamento|boleto)\b/,
    operations: /\b(visita tecnica)\b/,
    reviewLegal: true,
  },
};

export function getDocumentExecutor(agentId: string, version = DOCUMENT_EXECUTOR_VERSION): DocumentExecutor | undefined {
  return Object.hasOwn(profiles, agentId) && [LEGACY_EXECUTOR_VERSION, DOCUMENT_EXECUTOR_VERSION].includes(version)
    ? (text, signal) => classifyDocument(agentId, text, signal, version)
    : undefined;
}

export function classifyDocument(agentId: string, input: string, signal?: AbortSignal, version = DOCUMENT_EXECUTOR_VERSION): DocumentOutput {
  signal?.throwIfAborted();
  if (!Object.hasOwn(profiles, agentId)) throw new TypeError("Unknown executor profile.");
  if (!input.trim() || input.length > 20_000) throw new RangeError("Invalid document text length.");
  const { legal, finance, operations, reviewLegal } = profiles[agentId];
  const content = input.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  if (version !== LEGACY_EXECUTOR_VERSION && [legal, finance, operations].filter((pattern) => pattern.test(content)).length > 1) {
    return { label: "indefinido", flaggedForReview: true };
  }
  if (legal.test(content)) return { label: "juridico", flaggedForReview: reviewLegal };
  if (finance.test(content)) return { label: "financeiro", flaggedForReview: false };
  if (operations.test(content)) return { label: "operacoes", flaggedForReview: false };
  return { label: "indefinido", flaggedForReview: true };
}
