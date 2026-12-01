"use client";

import { ArrowRight, CircleCheck, CircleHelp, CircleMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EVIDENCE_LABELS, type DiagnosticStatus, type Intake, type Opportunity } from "@/lib/discovery/diagnostic";
import { localInterviewQuestions } from "@/lib/discovery/interview";
import { assessCatalog } from "@/lib/discovery/recommendations";

const STATUS: Record<DiagnosticStatus, { label: string; tone: "success" | "warning" | "secondary" }> = {
  ready: { label: "Pode investigar", tone: "success" },
  clarify: { label: "Falta esclarecer", tone: "warning" },
  no_need: { label: "Manter processo", tone: "secondary" },
  not_viable: { label: "Inviável no piloto", tone: "secondary" },
};
const PAIN = { repetition: "Trabalho repetitivo", rework: "Retrabalho", delay: "Atraso", none: "Sem gargalo relevante" };
const LEVEL = { low: "baixo", medium: "médio", high: "alto" };
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function DiagnosisReview({ profile, opportunities, approved, busy, onEdit, onApprove, onConfigure }: {
  profile: Intake["profile"];
  opportunities: Opportunity[];
  approved: boolean;
  busy: boolean;
  onEdit: () => void;
  onApprove: () => void;
  onConfigure: (opportunity: Opportunity, agentId: string) => void;
}) {
  const needsClarification = opportunities.some(({ status }) => status === "clarify");
  const followUps = approved ? [] : localInterviewQuestions(opportunities);
  return (
    <section className="space-y-5" aria-labelledby="diagnosis-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="diagnosis-title" className="font-display text-xl font-semibold">Diagnóstico da operação</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            O Pulse verifica se a rotina pode ser testada, compara o esforço atual e usa esforço de implantação e risco para ordenar oportunidades semelhantes.
          </p>
        </div>
        {approved && <Badge variant="success"><CircleCheck className="mr-1 size-4" aria-hidden="true" /> Aprovado pelo gestor</Badge>}
      </div>
      <dl className="grid gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm sm:grid-cols-3">
        <div className="min-w-0"><dt className="text-muted-foreground">Segmento</dt><dd className="break-words font-medium">{profile.sector}</dd></div>
        <div className="min-w-0"><dt className="text-muted-foreground">Equipe</dt><dd className="break-words font-medium">{profile.team}</dd></div>
        <div className="min-w-0"><dt className="text-muted-foreground">Objetivo da operação</dt><dd className="break-words font-medium">{profile.objective}</dd></div>
      </dl>
      <ol className="divide-y divide-border rounded-2xl border border-border bg-card">
        {opportunities.map((entry) => {
          const { process, status, impact, monthlyHours, currentLaborCost, questions, reasons } = entry;
          const state = STATUS[status];
          const catalog = approved ? assessCatalog(entry) : null;
          const followUp = followUps.find(({ processId }) => processId === process.id);
          return (
            <li key={process.id} className="space-y-4 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold">{process.name}</h3>
                <Badge variant={state.tone}>{state.label}</Badge>
              </div>
              <p className="break-words text-sm text-muted-foreground">{process.description}</p>
              <dl className="grid gap-3 rounded-xl bg-muted/50 p-4 text-sm sm:grid-cols-3">
                <div><dt className="text-muted-foreground">Esforço atual</dt><dd className="font-semibold">{number.format(monthlyHours)} h/mês</dd></div>
                <div><dt className="text-muted-foreground">Custo de mão de obra atual</dt><dd className="font-semibold">{currency.format(currentLaborCost)}/mês</dd></div>
                <div>
                  <dt className="text-muted-foreground">Gargalo informado</dt>
                  <dd className="font-semibold">{PAIN[process.pain]}</dd>
                  {process.reworkPercent > 0 && <dd className="text-muted-foreground">{number.format(process.reworkPercent)}% de retrabalho</dd>}
                </div>
              </dl>
              <p className="text-sm">
                Impacto {LEVEL[impact]} · esforço de implantação {LEVEL[process.effort]} · risco {LEVEL[process.risk]}
              </p>
              <p className="break-words text-sm text-muted-foreground">
                Fonte informada: {EVIDENCE_LABELS[process.evidence]}{process.evidenceNote ? ` · ${process.evidenceNote}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">Tempo e custo são calculados a partir da baseline informada.</p>
              {reasons.map((reason) => <p key={reason} className="text-sm">{reason}</p>)}
              {questions.length > 0 && (
                <ul className="space-y-1 rounded-xl border border-amber-500/40 p-3 text-sm">
                  {questions.map((question) => <li key={question} className="flex items-start gap-2"><CircleHelp className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{question}</li>)}
                </ul>
              )}
              {followUp && (
                <details className="rounded-xl border border-border px-3 py-2 text-sm">
                  <summary className="cursor-pointer font-medium">Pergunta para aprofundar a entrevista</summary>
                  <blockquote className="mt-2 break-words text-muted-foreground">“{followUp.quote}”</blockquote>
                  <p className="mt-2">{followUp.question}</p>
                  <p className="mt-1 text-muted-foreground">Se a resposta mudar a baseline, revise as informações da rotina.</p>
                </details>
              )}
              {catalog && status === "ready" && (
                <div className="space-y-3 border-t border-border pt-4">
                  <h4 className="text-sm font-semibold">Agentes compatíveis</h4>
                  {catalog.eligible.length === 0 && (
                    <p className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CircleMinus className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      Nenhum agente do catálogo piloto atende aos requisitos desta rotina.
                    </p>
                  )}
                  {catalog.eligible.map(({ agent, monthlyCost, canTrial }) => (
                    <div key={agent.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
                      <div className="min-w-0 flex-1 basis-60 text-sm">
                        <p className="font-medium">{agent.name} · {currency.format(monthlyCost)}/mês</p>
                        <p className="mt-1 text-muted-foreground">Compatibilidade estimada nas fichas para tarefa, formato e integração. {canTrial
                          ? "O teste local avalia a classificação de texto sintético com revisão humana."
                          : "O executor local é limitado à triagem de texto e não cobre esta configuração."}</p>
                        <p className="mt-1 text-muted-foreground">Limites do catálogo: {agent.limits.join(" · ")}. O desempenho do fornecedor ainda precisa ser validado.</p>
                      </div>
                      {canTrial && <Button type="button" variant="outline" onClick={() => onConfigure(entry, agent.id)}>
                        Configurar teste <ArrowRight className="size-4" aria-hidden="true" />
                      </Button>}
                    </div>
                  ))}
                  {catalog.excluded.length > 0 && (
                    <details className="text-sm text-muted-foreground">
                      <summary className="cursor-pointer">Por que outros agentes ficaram de fora?</summary>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {catalog.excluded.map(({ agent, blockers }) => <li key={agent.id}>{agent.name} · {blockers.join(" ")}</li>)}
                      </ul>
                    </details>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" disabled={busy} onClick={onEdit}>Revisar informações</Button>
        {!approved && (
          <Button type="button" variant="brand" disabled={busy || needsClarification} onClick={onApprove}>
            Aprovar diagnóstico
          </Button>
        )}
        {needsClarification && <p className="text-sm text-muted-foreground">Resolva os esclarecimentos indicados para aprovar.</p>}
      </div>
    </section>
  );
}
