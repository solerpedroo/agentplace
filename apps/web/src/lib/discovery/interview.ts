import { z } from "zod";
import type { Intake, Opportunity } from "./diagnostic";

const suggestionSchema = z.array(z.object({
  processId: z.uuid(),
  quote: z.string().min(8).max(160),
  topic: z.enum(["handoff", "manual_check", "exceptions"]),
}).strict()).max(6);

const questions = {
  handoff: "Em que etapa a demanda muda de responsável? Como a equipe mede o tempo de espera?",
  manual_check: "Que parte da conferência exige julgamento humano? Qual seria um erro inaceitável?",
  exceptions: "Quais exceções exigem retrabalho e qual parcela dos casos elas representam?",
};

export type InterviewQuestion = { processId: string; quote: string; question: string };

const signals = {
  handoff: /\b(fila|filas|encaminh[a-z]+|deleg[a-z]+)\b/iu,
  manual_check: /\b(confer[a-z]+|revis[a-z]+|manual[a-z]*)\b/iu,
  exceptions: /\b(retrabalho|exceção|exceções|divergência|ilegível)\b/iu,
};

export function localInterviewQuestions(opportunities: Opportunity[]): InterviewQuestion[] {
  return opportunities.flatMap(({ process, status }) => {
    if (status !== "ready") return [];
    const excerpt = process.description.split(/(?<=[.!?])\s+/u)
      .find((sentence) => Object.values(signals).some((signal) => signal.test(sentence)));
    if (!excerpt) return [];
    const topic = (Object.keys(signals) as (keyof typeof signals)[]).find((key) => signals[key].test(excerpt));
    return topic ? [{ processId: process.id, quote: excerpt.slice(0, 160), question: questions[topic] }] : [];
  });
}

// An optional adapter receives sample descriptions explicitly labeled synthetic.
// Deploying an external adapter also requires data authorization and redaction.
export type InterviewAdapter = (
  descriptions: ReadonlyArray<Readonly<{ processId: string; description: string }>>,
) => Promise<unknown>;

export async function suggestInterviewQuestions(
  intake: Intake,
  opportunities: Opportunity[],
  adapter: InterviewAdapter,
) {
  const descriptions = intake.processes
    .filter((process) => process.privacy === "synthetic" && process.evidence === "synthetic")
    .map(({ id, description }) => ({ processId: id, description }));
  if (!descriptions.length) return [];
  try {
    const parsed = suggestionSchema.safeParse(await adapter(descriptions));
    if (!parsed.success) return [];
    const suggestions = new Map<string, InterviewQuestion>();
    for (const { processId, quote, topic } of parsed.data) {
      if (
        descriptions.some((process) => process.processId === processId && process.description.includes(quote))
        && opportunities.some((opportunity) => opportunity.process.id === processId && opportunity.status !== "no_need")
      ) {
        suggestions.set(`${processId}:${topic}`, { processId, quote, question: questions[topic] });
      }
    }
    return [...suggestions.values()];
  } catch {
    return [];
  }
}
