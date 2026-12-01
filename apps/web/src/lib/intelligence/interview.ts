import { z } from "zod";

export const interviewFields = [
  "sector", "teamSize", "process", "bottleneck", "monthlyVolume", "handlingMinutes",
  "errors", "tools", "consequence", "rework", "approval",
] as const;

export type InterviewField = (typeof interviewFields)[number];

const fieldSchema = z.enum(interviewFields);
const evidenceId = z.uuid();
const factValue = z.string().trim().min(1).max(500);
const claimSchema = z.object({ value: factValue, evidenceId }).strict();
const factSchema = claimSchema.extend({ origin: z.enum(["declared", "inferred", "confirmed"]) });

export const maxInterviewTurns = 30;
export const maxInterviewTurnLength = 1200;
export const syntheticInterviewOpening = "Tenho um escritório contábil fictício com 12 funcionários. Perdemos muito tempo conferindo documentos enviados pelos clientes e frequentemente precisamos cobrar informações que estão faltando.";

export const interviewSchema = z.object({
  turns: z.array(z.object({
    id: evidenceId,
    text: z.string().trim().min(1).max(maxInterviewTurnLength),
    field: fieldSchema.optional(),
  }).strict()).max(maxInterviewTurns),
  facts: z.partialRecord(fieldSchema, factSchema),
  conflicts: z.partialRecord(fieldSchema, claimSchema),
}).strict().superRefine((state, context) => {
  const ids = new Set(state.turns.map(({ id }) => id));
  if (ids.size !== state.turns.length || [...Object.values(state.facts), ...Object.values(state.conflicts)]
    .some((fact) => fact && !ids.has(fact.evidenceId))) {
    context.addIssue({ code: "custom", message: "Referência de evidência inválida." });
  }
  for (const facts of [state.facts, state.conflicts]) {
    for (const field of interviewFields) {
      const fact = facts[field];
      if (fact && normalizeFact(field, fact.value) !== fact.value) {
        context.addIssue({ code: "custom", message: "Valor de entrevista inválido.", path: [field] });
      }
    }
  }
});

export type InterviewState = z.infer<typeof interviewSchema>;

export function emptyInterview(): InterviewState {
  return { turns: [], facts: {}, conflicts: {} };
}

const numericRanges = {
  teamSize: [1, 100_000],
  monthlyVolume: [1, 1_000_000],
  handlingMinutes: [0.1, 480],
  rework: [0, 100],
} as const;

function normalizeFact(field: InterviewField, value: string) {
  const clean = value.trim();
  if (!clean || clean.length > 500) return null;
  if (!(field in numericRanges)) return clean;
  // Decimal comma and grouped Brazilian numbers. Canonical dotted decimals also
  // enter here when a previously extracted claim is validated or confirmed.
  const numberText = /^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/u.test(clean)
    ? clean.replace(/\./gu, "").replace(",", ".")
    : clean.replace(",", ".");
  if (!/^\d+(?:\.\d{1,2})?$/u.test(numberText)) return null;
  const number = Number(numberText);
  const [min, max] = numericRanges[field as keyof typeof numericRanges];
  if (number < min || number > max || (["teamSize", "monthlyVolume"].includes(field) && !Number.isInteger(number))) return null;
  return String(number);
}

const needed = ["process", "bottleneck", "monthlyVolume", "handlingMinutes", "errors", "tools", "consequence", "rework", "approval"] as const;

const labels: Record<InterviewField, string> = {
  sector: "Setor", teamSize: "Tamanho da equipe", process: "Rotina", bottleneck: "Gargalo",
  monthlyVolume: "Volume mensal", handlingMinutes: "Minutos por caso", errors: "Erros recorrentes",
  tools: "Ferramentas", consequence: "Impacto de um erro", rework: "Retrabalho (%)", approval: "Revisão humana",
};

function nextField(state: InterviewState, missing: InterviewField[]) {
  const { process, bottleneck } = state.facts;
  const repeatWork = /falt|retrab|cobrar|refazer/i.test(bottleneck?.value ?? "");
  const priority: InterviewField[] = [
    "process", "bottleneck", "monthlyVolume", "handlingMinutes", ...(repeatWork ? ["errors", "rework"] as const : []),
    "tools", "consequence", "approval", "errors", "rework",
  ];
  if (!process) return missing.includes("process") ? "process" : null;
  return priority.find((field) => missing.includes(field) && state.turns.filter((turn) => turn.field === field).length < 2) ?? null;
}

function questionFor(field: InterviewField, facts: InterviewState["facts"]): string {
  const document = /documen|conferência|contábil/i.test(facts.process?.value ?? "");
  const gap = /falt|cobrar/i.test(facts.bottleneck?.value ?? "");
  const questions: Record<InterviewField, string> = {
    sector: "Em que setor a equipe atua?",
    teamSize: "Quantas pessoas trabalham nessa operação?",
    process: "Descreva uma rotina concreta, desde o que a inicia até a entrega final.",
    bottleneck: document ? "Em qual etapa da conferência a equipe perde mais tempo?" : "Qual etapa da rotina mais atrasa ou precisa ser refeita?",
    monthlyVolume: document ? "Em média, quantos documentos a equipe confere por mês?" : "Em média, quantos casos dessa rotina a equipe processa por mês?",
    handlingMinutes: document ? "Quanto tempo leva para conferir um documento típico, em minutos?" : "Quantos minutos de trabalho ativo um caso típico exige?",
    errors: gap ? "Quais dados ou documentos costumam chegar faltando?" : "Quais erros ou exceções aparecem com mais frequência?",
    tools: "Onde a equipe recebe, registra e acompanha cada caso? Quais ferramentas usa?",
    consequence: "O que pode acontecer se um caso for classificado ou revisado incorretamente?",
    rework: "Entre cada 100 casos, quantos precisam ser reabertos, corrigidos ou cobrados de novo?",
    approval: "Quem revisa os casos e em que momento a aprovação humana é obrigatória?",
  };
  return questions[field];
}

export function interviewStatus(state: InterviewState) {
  const conflicts = interviewFields.filter((field) => state.conflicts[field]);
  const missing = needed.filter((field) => !state.facts[field]);
  const field = conflicts[0] ?? (state.turns.length < maxInterviewTurns - 1 ? nextField(state, missing) : null);
  const { process, bottleneck } = state.facts;
  const hypotheses = process && bottleneck ? [{
    label: /falt|cobrar/i.test(bottleneck.value)
      ? "Testar uma checagem de completude antes da conferência."
      : "Medir se uma triagem prévia reduz o trabalho nessa etapa.",
    evidenceIds: [...new Set([process.evidenceId, bottleneck.evidenceId])],
  }] : [];
  return {
    question: field ? {
      field,
      text: state.conflicts[field]
        ? `Há respostas divergentes para ${labels[field].toLowerCase()}. Confirme o valor no painel de evidências.`
        : questionFor(field, state.facts),
    } : null,
    missing,
    conflicts,
    ready: missing.length === 0 && conflicts.length === 0
      && needed.every((key) => state.facts[key]?.origin !== "inferred"),
    hypotheses,
  };
}

const numericSignals = {
  teamSize: /(\d[\d.,]*)\s*(?:funcionários?|colaboradores?|pessoas)\b/giu,
  monthlyVolume: /(\d[\d.,]*)\s*(?:documentos?|casos?|solicitações|chamados?|notas?)?\s*(?:por mês|ao mês|mensais|mensalmente)\b/giu,
  handlingMinutes: /(\d[\d.,]*)\s*(?:minutos?|min\b)\s*(?:por\s*(?:documento|caso|nota)|de\s*(?:conferência|revisão))/giu,
  rework: /(\d[\d.,]*)\s*%\s*(?:de\s*)?(?:retrabalho|reabertura|correção)/giu,
};

function localClaims(text: string, asked?: InterviewField) {
  const claims: Partial<Record<InterviewField, { value: string; origin: "declared" | "inferred" }>> = {};
  const ambiguity: Partial<Record<InterviewField, string>> = {};
  const add = (field: InterviewField, value: string, origin: "declared" | "inferred" = "declared") => {
    if (normalizeFact(field, value)) claims[field] = { value, origin };
  };
  for (const field of Object.keys(numericSignals) as (keyof typeof numericSignals)[]) {
    const values = new Set([...text.matchAll(numericSignals[field])]
      .map((match) => normalizeFact(field, match[1])).filter((value) => value !== null));
    const [value, alternate] = values;
    if (value) add(field, value);
    if (alternate) ambiguity[field] = alternate;
  }

  const sector = text.match(/\b(?:escritório contábil|(?:empresa|consultoria) de contabilidade)\b/iu)?.[0];
  if (sector) add("sector", sector);
  const documentProcess = text.match(/\b(?:confer(?:ir|indo|ência de)|revis(?:ar|ando|ão de)|triag(?:em de|ar)|classific(?:ar|ando|ação de))\s+(?:os?\s+)?(?:documentos?|notas fiscais?|comprovantes?)(?:\s+enviados pelos clientes)?/iu)?.[0];
  if (documentProcess) add("process", documentProcess);
  const bottleneck = text.match(/[^.!?;]*(?:perdemos (?:muito )?tempo|retrabalho|faltam? (?:os |as )?(?:documentos|informações)|informações que estão faltando|precisamos cobrar)[^.!?;]*/iu)?.[0];
  if (bottleneck) add("bottleneck", bottleneck.trim());
  if (asked && !claims[asked]) {
    if (asked in numericRanges) {
      const direct = text.match(/^\s*(\d[\d.,]*)\s*(?:%|minutos?|min|documentos?|casos?|pessoas)?\s*[.!]?\s*$/iu)?.[1];
      if (direct) add(asked, direct);
    } else if (Object.keys(claims).length === 0
      && !Object.values(numericSignals).some((pattern) => [...text.matchAll(pattern)].length)
      && !/^(?:não sei|não sabemos|sem dados|desconheço|a medir|a apurar|não tenho(?: essa)? informação)\b/iu.test(text.trim())) {
      add(asked, text);
    }
  }
  return { claims, ambiguity };
}

export const providerFields = ["sector", "process", "bottleneck", "errors", "tools", "consequence", "approval"] as const;

export const providerClaimsSchema = z.object({
  claims: z.array(z.object({ field: z.enum(providerFields), quote: factValue }).strict()).max(providerFields.length),
}).strict();

export function advanceInterview(state: InterviewState, input: string, modelOutput?: unknown): InterviewState {
  const text = input.trim();
  if (!text || text.length > maxInterviewTurnLength || state.turns.length >= maxInterviewTurns) return state;
  const status = interviewStatus(state);
  const asked = status.conflicts.length ? undefined : status.question?.field;
  const id = crypto.randomUUID();
  const next: InterviewState = {
    turns: [...state.turns, { id, text, ...(asked && { field: asked }) }],
    facts: { ...state.facts },
    conflicts: { ...state.conflicts },
  };
  const { claims, ambiguity } = localClaims(text, asked);
  const provider = providerClaimsSchema.safeParse(modelOutput);
  if (provider.success) {
    for (const { field, quote } of provider.data.claims) {
      if (!claims[field] && text.includes(quote)) claims[field] = { value: quote, origin: "inferred" };
    }
  }
  for (const field of interviewFields) {
    const claim = claims[field];
    const value = claim && normalizeFact(field, claim.value);
    if (!claim || !value) continue;
    const previous = state.facts[field];
    if (previous && previous.value.localeCompare(value, "pt-BR", { sensitivity: "base" }) !== 0) {
      if (asked === field || field in numericRanges) next.conflicts[field] = { value, evidenceId: id };
    } else if (!previous) {
      next.facts[field] = { value, evidenceId: id, origin: claim.origin };
    }
    if (ambiguity[field] && !next.conflicts[field]) next.conflicts[field] = { value: ambiguity[field], evidenceId: id };
  }
  return next;
}

export function reviewInterview(state: InterviewState, field: InterviewField, input: string): InterviewState {
  const next = { ...state, facts: { ...state.facts }, conflicts: { ...state.conflicts } };
  const value = normalizeFact(field, input);
  if (!value) {
    if (!input.trim()) {
      delete next.facts[field];
      delete next.conflicts[field];
      return next;
    }
    return state;
  }
  const original = [state.facts[field], state.conflicts[field]].find((claim) => claim?.value === value);
  if (!original && state.turns.length >= maxInterviewTurns) return state;
  const id = original?.evidenceId ?? crypto.randomUUID();
  next.turns = original ? state.turns : [...state.turns, { id, text: input.trim(), field }];
  next.facts[field] = { value, evidenceId: id, origin: "confirmed" };
  delete next.conflicts[field];
  return next;
}
