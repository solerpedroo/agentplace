import { CATALOG_AGENTS } from "@/lib/fixtures/agents";
import type { Opportunity, OperationProcess } from "@/lib/discovery/diagnostic";

type Capabilities = {
  task: "document" | "contract";
  formats: OperationProcess["format"][];
  integrations: OperationProcess["integration"][];
  handlesHighRisk: boolean;
};

// Explicit compatibility of the synthetic catalog, independent of popularity or vendor claims.
const capabilities: Record<string, Capabilities> = {
  "doc-triage-prime": {
    task: "document", formats: ["text_pdf", "scanned_pdf", "image"],
    integrations: ["manual", "csv"], handlesHighRisk: true,
  },
  "paperflow-lite": {
    task: "document", formats: ["text_pdf"],
    integrations: ["manual", "webhook"], handlesHighRisk: false,
  },
  "clause-sentinel": {
    task: "contract", formats: ["text_pdf", "scanned_pdf", "docx"],
    integrations: ["manual"], handlesHighRisk: true,
  },
};

export function assessCatalog(opportunity: Opportunity) {
  if (opportunity.status !== "ready") return { eligible: [], excluded: [] };
  const { process } = opportunity;
  const options = CATALOG_AGENTS.map((agent) => {
    const capability = capabilities[agent.id];
    const monthlyCost = Math.round(agent.pricePerUnit * process.monthlyVolume * 100) / 100;
    const blockers: string[] = [];
    if (!capability || capability.task !== process.type) blockers.push("Tarefa fora do escopo.");
    if (capability && !capability.formats.includes(process.format)) blockers.push("Formato incompatível.");
    if (capability && !capability.integrations.includes(process.integration)) blockers.push("Integração necessária indisponível.");
    if (capability && process.risk === "high" && !capability.handlesHighRisk) blockers.push("Sem suporte à sinalização de criticidade exigida.");
    if (process.budgetMonthly !== null && monthlyCost > process.budgetMonthly) blockers.push("Preço de execução acima do teto informado.");
    const canTrial = agent.executionMode === "local_trial"
      && process.type === "document"
      && process.format === "text_pdf"
      && process.integration === "manual";
    return { agent, monthlyCost, blockers, canTrial };
  });
  return {
    eligible: options.filter(({ blockers }) => blockers.length === 0).sort((a, b) => a.monthlyCost - b.monthlyCost),
    excluded: options.filter(({ blockers }) => blockers.length > 0),
  };
}
