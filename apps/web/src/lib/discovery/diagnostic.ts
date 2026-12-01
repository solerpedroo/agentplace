import { z } from "zod";

export const PROCESS_TYPES = {
  document: "Triagem documental",
  contract: "Revisão de contratos",
  support: "Atendimento",
  finance: "Gestão financeira",
  other: "Outra rotina",
} as const;

export const DOCUMENT_FORMATS = {
  text_pdf: "PDF pesquisável",
  scanned_pdf: "PDF digitalizado",
  image: "Imagem (PNG/JPG)",
  docx: "DOCX",
} as const;

export const INTEGRATIONS = {
  manual: "Operação manual",
  csv: "Exportação CSV",
  webhook: "Webhook",
  erp: "Integração com ERP",
} as const;

export const EVIDENCE_LABELS = {
  declared: "Relato do operador",
  observed: "Medição feita pela equipe",
  synthetic: "Cenário sintético",
} as const;

const requiredText = (max: number) => z.string().trim().min(1).max(max);
export const transferableInterviewFields = ["sector", "process", "monthlyVolume", "handlingMinutes", "rework"] as const;
export const INTERVIEW_TRANSFER_LABELS = {
  sector: "Segmento",
  process: "Rotina",
  monthlyVolume: "Volume mensal",
  handlingMinutes: "Minutos por caso",
  rework: "Retrabalho",
} as const satisfies Record<(typeof transferableInterviewFields)[number], string>;
export const INTERVIEW_TRANSFER_ORIGINS = {
  declared: "Declarado na entrevista",
  confirmed: "Confirmado na entrevista",
} as const;
const interviewEvidenceSchema = z.object({
  field: z.enum(transferableInterviewFields),
  evidenceId: z.uuid(),
  origin: z.enum(["declared", "confirmed"]),
  turnLabel: z.string().trim().min(1).max(32).optional(),
}).strict();
export type IntakeInterviewEvidence = z.infer<typeof interviewEvidenceSchema>;

const processSchema = z.object({
  id: z.uuid(),
  name: requiredText(100),
  description: requiredText(500),
  type: z.enum(["document", "contract", "support", "finance", "other"]),
  occurrences: z.number().int().min(1).max(100_000),
  period: z.enum(["week", "month"]),
  casesPerOccurrence: z.number().int().min(1).max(100_000),
  monthlyVolume: z.number().int().min(1).max(1_000_000),
  minutesPerCase: z.number().min(0.1).max(480),
  hourlyCost: z.number().min(0).max(10_000),
  reworkPercent: z.number().min(0).max(100),
  pain: z.enum(["repetition", "rework", "delay", "none"]),
  risk: z.enum(["low", "medium", "high"]),
  effort: z.enum(["low", "medium", "high"]),
  evidence: z.enum(["declared", "observed", "synthetic"]),
  evidenceNote: z.string().trim().max(400),
  format: z.enum(["text_pdf", "scanned_pdf", "image", "docx"]),
  integration: z.enum(["manual", "csv", "webhook", "erp"]),
  privacy: z.enum(["synthetic", "restricted"]),
  supervision: z.boolean(),
  budgetMonthly: z.number().min(0).max(10_000_000).nullable(),
  interviewEvidence: z.array(interviewEvidenceSchema).max(transferableInterviewFields.length).optional(),
});

export const intakeSchema = z.object({
  profile: z.object({
    sector: requiredText(100),
    team: requiredText(100),
    objective: requiredText(240),
  }),
  processes: z.array(processSchema).min(1).max(6).refine(
    (processes) => new Set(processes.map(({ id }) => id)).size === processes.length,
    "Cada rotina deve ter um identificador distinto.",
  ),
});

export type Intake = z.infer<typeof intakeSchema>;
export type OperationProcess = z.infer<typeof processSchema>;
export type ProcessDraft = Omit<OperationProcess, NumericField> & Record<NumericField, string>;
type NumericField = "occurrences" | "casesPerOccurrence" | "monthlyVolume" | "minutesPerCase" | "hourlyCost" | "reworkPercent" | "budgetMonthly";

export type IntakeDraft = { profile: Intake["profile"]; processes: ProcessDraft[] };

export function newProcess(): ProcessDraft {
  return {
    id: crypto.randomUUID(), name: "", description: "", type: "document",
    occurrences: "", period: "month", casesPerOccurrence: "", monthlyVolume: "",
    minutesPerCase: "", hourlyCost: "", reworkPercent: "", pain: "repetition",
    risk: "medium", effort: "low", evidence: "declared", evidenceNote: "",
    format: "text_pdf", integration: "manual", privacy: "synthetic", supervision: false,
    budgetMonthly: "",
  };
}

const requiredNumber = (value: string) => value.trim() === "" ? undefined : Number(value);

export function parseIntake(draft: IntakeDraft) {
  return intakeSchema.safeParse({
    profile: draft.profile,
    processes: draft.processes.map((process) => ({
      ...process,
      occurrences: requiredNumber(process.occurrences),
      casesPerOccurrence: requiredNumber(process.casesPerOccurrence),
      monthlyVolume: requiredNumber(process.monthlyVolume),
      minutesPerCase: requiredNumber(process.minutesPerCase),
      hourlyCost: requiredNumber(process.hourlyCost),
      reworkPercent: requiredNumber(process.reworkPercent),
      budgetMonthly: requiredNumber(process.budgetMonthly) ?? null,
    })),
  });
}

export type DiagnosticStatus = "ready" | "clarify" | "no_need" | "not_viable";
export type Opportunity = {
  process: OperationProcess;
  status: DiagnosticStatus;
  monthlyHours: number;
  currentLaborCost: number;
  impact: "high" | "medium" | "low";
  questions: string[];
  reasons: string[];
};

const impactRank = { high: 2, medium: 1, low: 0 };
const effortRank = { low: 0, medium: 1, high: 2 };
const statusRank = { ready: 0, clarify: 1, not_viable: 2, no_need: 3 };

export function diagnose(intake: Intake): Opportunity[] {
  return intake.processes.map((process): Opportunity => {
    const monthlyHours = process.monthlyVolume * process.minutesPerCase / 60;
    const currentLaborCost = monthlyHours * process.hourlyCost;
    const frequencyVolume = process.occurrences * process.casesPerOccurrence
      * (process.period === "week" ? 52 / 12 : 1);
    const questions: string[] = [];
    const reasons: string[] = [];
    if (Math.abs(frequencyVolume - process.monthlyVolume) / Math.max(frequencyVolume, process.monthlyVolume) > 0.25) {
      questions.push(`A frequência indica cerca de ${Math.round(frequencyVolume).toLocaleString("pt-BR")} casos/mês. Confirme o volume mensal ou ajuste a frequência e o lote.`);
    }
    if (process.evidence === "observed" && !process.evidenceNote) {
      questions.push("Informe a fonte ou a janela da medição, usando apenas dados agregados.");
    }
    if (process.pain === "rework" && process.reworkPercent === 0) {
      questions.push("O retrabalho foi indicado como gargalo, mas está em 0%. Confirme a taxa ou ajuste o gargalo principal.");
    }
    if (process.pain === "none" && process.reworkPercent > 0) {
      questions.push("Há retrabalho informado. Confirme se ele justifica investigar um gargalo ou revise a taxa.");
    }
    let status: DiagnosticStatus = "ready";
    if (questions.length) status = "clarify";
    else if (process.pain === "none") {
      status = "no_need";
      reasons.push("A equipe não reportou um gargalo que justifique um teste.");
    } else if (process.privacy === "restricted" || !process.supervision) {
      status = "not_viable";
      if (process.privacy === "restricted") reasons.push("A rotina exige dados restritos. O piloto aceita apenas amostras sintéticas.");
      if (!process.supervision) reasons.push("O teste exige uma pessoa disponível para revisar os resultados.");
    } else {
      reasons.push("A baseline foi informada e há supervisão humana disponível.");
    }
    const impact = monthlyHours >= 40 ? "high" : monthlyHours >= 10 ? "medium" : "low";
    return { process, status, monthlyHours, currentLaborCost, impact, questions, reasons };
  }).sort((a, b) => statusRank[a.status] - statusRank[b.status]
    || impactRank[b.impact] - impactRank[a.impact]
    || effortRank[a.process.effort] - effortRank[b.process.effort]
    || effortRank[a.process.risk] - effortRank[b.process.risk]
    || b.monthlyHours - a.monthlyHours);
}
