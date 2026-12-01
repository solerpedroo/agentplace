"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { getAgent } from "@/lib/fixtures/agents";
import { discoveryInputSchema } from "@/lib/trial-contracts";
import type { Opportunity } from "@/lib/discovery/diagnostic";
import type { DiscoveryInput } from "@/lib/types";
import { Field, Section } from "./form-fields";

export function TrialSetup({ opportunity, agentId, onStart, onBack }: {
  opportunity: Opportunity;
  agentId: string;
  onStart: (input: DiscoveryInput) => void;
  onBack: () => void;
}) {
  const [error, setError] = useState("");
  const { process } = opportunity;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = new FormData(event.currentTarget);
    const n = (key: string) => Number(input.get(key));
    const parsed = discoveryInputSchema.safeParse({
      routineId: process.type, routineLabel: process.name, agentId,
      opportunityId: process.id, opportunityEvidence: process.evidenceNote || undefined, baselineEvidence: process.evidence,
      sampleSize: n("sampleSize"), successCriteria: `Acurácia mínima de ${n("accuracy")}% e ganho líquido mensal mínimo de R$ ${n("minimum")}.`,
      unacceptableError: String(input.get("unacceptableError")),
      baselineMinutesPerCase: process.minutesPerCase, baselineHourlyCost: process.hourlyCost, monthlyVolume: process.monthlyVolume,
      criteria: {
        minAccuracy: n("accuracy") / 100,
        maxCriticalErrors: n("criticalErrors"),
        minMonthlyNetSavings: n("minimum"),
      },
      economics: {
        humanMinutesPerCase: n("humanMinutes"),
        recurringMonthlyCost: n("recurring"),
        initialInvestment: n("investment"),
        realizableShare: n("realizable") / 100,
      },
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revise os critérios do teste.");
      return;
    }
    setError("");
    onStart(parsed.data);
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <Section title="Critérios de aceite" detail={`${process.name} · ${getAgent(agentId)?.name ?? "Agente"} · amostra sintética.`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Casos na amostra" name="sampleSize" type="number" min={6} max={12} defaultValue={12} required />
          <Field label="Acurácia mínima (%)" name="accuracy" type="number" min={50} max={100} step="any" defaultValue={90} required />
          <Field label="Máximo de erros críticos" name="criticalErrors" type="number" min={0} max={process.risk === "high" ? 0 : 12} defaultValue={0} required />
          <Field label="Ganho líquido mensal mínimo (R$)" name="minimum" type="number" min={0} max={10000000} step="0.01" defaultValue={0} required />
        </div>
        <Field label="Erro inaceitável para esta rotina" name="unacceptableError" required maxLength={500} defaultValue="Deixar um documento crítico sem sinalização para revisão." hint="Este critério orienta a revisão humana. O executor mede a criticidade definida no gabarito sintético." />
      </Section>
      <Section title="Premissas financeiras" detail="A liberação de tempo só entra como economia financeira quando houver uma forma concreta de realizá-la.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Revisão humana por caso (min)" name="humanMinutes" type="number" min={0.1} max={480} step="any" defaultValue={1} required />
          <Field label="Tempo liberado convertível em economia (%)" name="realizable" type="number" min={0} max={100} step="any" defaultValue={0} required />
          <Field label="Outros custos recorrentes mensais (R$)" name="recurring" type="number" min={0} max={10000000} step="0.01" defaultValue={0} required />
          <Field label="Investimento inicial (R$)" name="investment" type="number" min={0} max={100000000} step="0.01" defaultValue={0} required />
        </div>
      </Section>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={onBack}>Voltar ao diagnóstico</Button>
        <Button type="submit" variant="brand">Iniciar teste supervisionado</Button>
      </div>
    </form>
  );
}
