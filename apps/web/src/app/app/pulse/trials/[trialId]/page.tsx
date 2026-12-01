"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAgent } from "@/lib/fixtures/agents";
import { SYNTHETIC_DOCUMENTS } from "@/lib/fixtures/documents";
import { SAMPLE_CASES } from "@/lib/fixtures/sample-cases";
import { usePulseHydrated, usePulseStore } from "@/lib/store/pulse-store";
import type { DocumentInput, SampleCase, TrialCaseResult } from "@/lib/types";
import { formatPercent, trialStatusLabel } from "@/lib/utils";

const errorMessages = {
  timeout: "A execução excedeu o limite de tempo.",
  invalid_output: "A amostra ou a resposta do executor não corresponde ao contrato.",
  executor_failed: "O executor encerrou antes de concluir a amostra.",
  interrupted: "A execução foi interrompida.",
};

const labels = {
  financeiro: "Financeiro",
  juridico: "Jurídico",
  operacoes: "Operações",
  indefinido: "Indefinido",
} satisfies Record<TrialCaseResult["predictedLabel"], string>;

export default function TrialJobPage() {
  const { trialId } = useParams<{ trialId: string }>();
  const router = useRouter();
  const hydrated = usePulseHydrated();
  const activeTrial = usePulseStore((state) => state.trial);
  const activeReport = usePulseStore((state) => state.report);
  const activeDiscovery = usePulseStore((state) => state.discovery);
  const archived = usePulseStore((state) => Object.hasOwn(state.history, trialId) ? state.history[trialId] : null);
  const execute = usePulseStore((state) => state.executeTrial);
  const interrupt = usePulseStore((state) => state.interruptTrial);
  const review = usePulseStore((state) => state.markCaseReviewed);
  const finish = usePulseStore((state) => state.completeHumanReview);

  const active = activeTrial?.id === trialId;
  const trial = active ? activeTrial : archived?.trial;
  const discovery = active ? activeDiscovery : archived?.discovery;
  const report = active ? activeReport : archived?.report;

  if (!hydrated) return <p role="status">Recuperando a execução deste navegador…</p>;
  if (!trial) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl">Trial não encontrado</h1>
        <Button asChild><Link href="/app/pulse/discovery">Abrir Discovery</Link></Button>
      </div>
    );
  }

  const agent = getAgent(trial.agentId);
  const reviewed = trial.results.filter((result) => result.reviewed).length;
  const matched = trial.results.filter((result) => result.matched).length;
  const critical = trial.results.filter((result) => result.criticalError || result.operatorCritical).length;
  const elapsed = trial.results.reduce((total, result) => total + result.elapsedMs, 0);
  const canReview = active && trial.status === "needs_review";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-medium text-brand">Experimentação supervisionada</p>
        <h1 className="font-display text-3xl font-semibold">{agent?.name ?? "Triagem documental"}</h1>
        <p className="text-muted-foreground">{discovery?.routineLabel} · {trial.documentIds.length} documentos sintéticos</p>
        <p className="max-w-2xl text-sm text-muted-foreground">Um perfil local classifica o texto por regras. O resultado mede o perfil deste teste e o desempenho do fornecedor precisa de validação própria.</p>
      </header>

      <section aria-label="Estado da execução" className="space-y-3 rounded-xl border bg-card p-4 sm:p-5">
        <Badge variant={trial.status === "failed" ? "danger" : "outline"}>{trialStatusLabel[trial.status]}</Badge>
        <p className="text-xs text-muted-foreground">
          Amostra {trial.datasetVersion} · Executor {trial.executorVersion}
          {trial.finishedExecutionAt ? ` · ${new Date(trial.finishedExecutionAt).toLocaleString("pt-BR")}` : ""}
        </p>
        {trial.error && <p role="alert" className="text-sm">{errorMessages[trial.error]}</p>}
        {active && (trial.status === "queued" || trial.status === "failed") && (
          <Button onClick={() => void execute(trialId)}>{trial.status === "queued" ? "Executar triagem" : "Tentar novamente"}</Button>
        )}
        {trial.status === "running" && (
          <div className="flex flex-wrap items-center gap-3" role="status">
            <p className="text-sm">Classificando documentos…</p>
            {active && <Button variant="ghost" onClick={() => interrupt(trialId)}>Recuperar execução interrompida</Button>}
          </div>
        )}
      </section>

      {trial.results.length > 0 && (
        <section className="space-y-4" aria-label="Avaliação e revisão humana">
          <dl className="grid grid-cols-2 gap-y-4 border-y py-4 sm:grid-cols-4">
            <Stat label="Acurácia do perfil" value={formatPercent(matched / trial.results.length)} />
            <Stat label="Erros críticos" value={String(critical)} />
            <Stat label="Casos revisados" value={`${reviewed}/${trial.results.length}`} />
            <Stat label="Tempo do executor" value={elapsed < 1 ? "< 1 ms" : `${Math.round(elapsed)} ms`} />
          </dl>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold">Revise as classificações</h2>
            <p className="text-sm text-muted-foreground">As correções ficam registradas à parte. A acurácia indica o resultado original do executor.</p>
            {discovery?.unacceptableError && <p className="text-sm"><strong>Erro inaceitável definido pelo gestor</strong> · {discovery.unacceptableError}. Sinalize ocorrências ao revisar a amostra.</p>}
          </div>
          {trial.results.map((result) => (
            <CaseReview
              key={result.caseId}
              result={result}
              input={SYNTHETIC_DOCUMENTS.find((item) => item.id === result.caseId)}
              reference={SAMPLE_CASES.find((item) => item.id === result.caseId)}
              enabled={canReview}
              onReview={(data) => {
                if (!review(trialId, result.caseId, data) && !usePulseStore.getState().storageIssue) {
                  toast.error("Não foi possível registrar a revisão.");
                }
              }}
            />
          ))}
          {canReview && (
            <Button disabled={reviewed !== trial.results.length} onClick={() => {
              const next = finish(trialId);
              if (next) router.push(`/app/pulse/reports/${next.id}`);
              else if (!usePulseStore.getState().storageIssue) toast.error("Não foi possível concluir a revisão. Confira o estado do teste e tente novamente.");
            }}>Concluir revisão e abrir relatório</Button>
          )}
          {report?.trialId === trial.id && <Button asChild><Link href={`/app/pulse/reports/${report.id}`}>Abrir relatório</Link></Button>}
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs text-muted-foreground">{label}</dt><dd className="font-mono font-semibold">{value}</dd></div>;
}

function CaseReview({ result, input, reference, enabled, onReview }: {
  result: TrialCaseResult;
  input?: DocumentInput;
  reference?: SampleCase;
  enabled: boolean;
  onReview: (data: { note: string; operatorCritical: boolean; correctedLabel?: TrialCaseResult["correctedLabel"] }) => void;
}) {
  const [note, setNote] = useState(result.operatorNote ?? "");
  const [operatorCritical, setOperatorCritical] = useState(result.operatorCritical ?? false);
  const [correction, setCorrection] = useState<TrialCaseResult["correctedLabel"]>(result.correctedLabel);
  return (
    <article className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-medium">{input?.title ?? result.caseId}</h3>
        <Badge variant={result.criticalError ? "danger" : result.matched ? "success" : "warning"}>
          {result.criticalError ? "Erro crítico" : result.matched ? "Correto" : "Divergência"}
        </Badge>
        {result.reviewed && <Badge variant="outline">Revisado</Badge>}
        {result.operatorCritical && <Badge variant="danger">Crítico na revisão humana</Badge>}
      </div>
      <details className="space-y-2 text-sm text-muted-foreground">
        <summary className="cursor-pointer">Trecho avaliado</summary>
        <p>{input?.text ?? "Trecho indisponível nesta versão."}</p>
      </details>
      <p className="text-sm">Referência <strong>{reference ? labels[reference.expectedLabel] : "—"}</strong> · Obtido <strong>{labels[result.predictedLabel]}</strong>{result.flaggedForReview ? " · Sinalizou revisão" : ""}</p>
      {enabled ? (
        <form className="grid items-end gap-3 sm:grid-cols-[minmax(8rem,1fr)_minmax(8rem,1.5fr)_auto]" onSubmit={(event) => {
          event.preventDefault();
          onReview({ note, operatorCritical, correctedLabel: correction });
        }}>
          <label className="flex min-h-9 gap-2 text-sm sm:col-span-3">
            <input type="checkbox" className="size-4 accent-current" checked={operatorCritical} onChange={(event) => setOperatorCritical(event.currentTarget.checked)} />
            Identifiquei uma falha no critério crítico do gestor
          </label>
          <div className="space-y-2">
            <Label htmlFor={`${result.caseId}-correction`}>Correção de categoria</Label>
            <select
              className="h-9 w-full rounded-md border bg-background px-2 text-sm"
              id={`${result.caseId}-correction`}
              value={correction ?? ""}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setCorrection(value === "financeiro" || value === "juridico" || value === "operacoes" ? value : undefined);
              }}
            >
              <option value="">Sem correção</option>
              <option value="financeiro">Financeiro</option>
              <option value="juridico">Jurídico</option>
              <option value="operacoes">Operações</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${result.caseId}-note`}>{result.criticalError || operatorCritical ? "Justificativa obrigatória" : "Nota opcional"}</Label>
            <Input id={`${result.caseId}-note`} value={note} maxLength={400} required={result.criticalError || operatorCritical} onChange={(event) => setNote(event.currentTarget.value)} />
          </div>
          <Button type="submit" size="sm" variant={result.reviewed ? "secondary" : "outline"}>{result.reviewed ? "Salvar revisão" : "Confirmar revisão"}</Button>
        </form>
      ) : (result.correctedLabel || result.operatorNote) && (
        <p className="text-sm text-muted-foreground">{result.correctedLabel ? `Correção: ${labels[result.correctedLabel]}. ` : ""}{result.operatorNote}</p>
      )}
    </article>
  );
}
