"use client";

import { useId, type FormEvent } from "react";
import { ClipboardList, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DOCUMENT_FORMATS, EVIDENCE_LABELS, INTEGRATIONS, PROCESS_TYPES, newProcess,
  type IntakeDraft, type ProcessDraft,
} from "@/lib/discovery/diagnostic";
import { removeInterviewTransferFields } from "@/lib/discovery/interview-draft";
import { Choice, Field, Section } from "./form-fields";

const PAINS = { repetition: "Trabalho repetitivo", rework: "Retrabalho", delay: "Atraso", none: "Sem gargalo relevante" } as const;
const LEVELS = { low: "Baixo", medium: "Médio", high: "Alto" } as const;
const FREQUENCIES = { week: "Semanal", month: "Mensal" } as const;
const PRIVACY = { synthetic: "Amostra sintética suficiente", restricted: "Exige dados reais ou restritos" } as const;

type RoutineEvidenceField = "process" | "monthlyVolume" | "handlingMinutes" | "rework";

const routineEvidenceEdits: Partial<Record<keyof ProcessDraft, RoutineEvidenceField>> = {
  name: "process",
  description: "process",
  monthlyVolume: "monthlyVolume",
  minutesPerCase: "handlingMinutes",
  reworkPercent: "rework",
};

function RoutineFields({ process, update, index }: {
  process: ProcessDraft;
  update: (next: ProcessDraft) => void;
  index: number;
}) {
  const descriptionId = useId();
  const set = <K extends keyof ProcessDraft>(key: K, value: ProcessDraft[K]) => {
    const next = { ...process, [key]: value };
    const field = index === 0 ? routineEvidenceEdits[key] : undefined;
    if (field) {
      const stripped = removeInterviewTransferFields(
        { profile: { sector: "", team: "", objective: "" }, processes: [{ ...process, [key]: value }] },
        [field],
      ).processes[0];
      update({ ...next, interviewEvidence: stripped.interviewEvidence });
      return;
    }
    update(next);
  };
  const document = process.type === "document" || process.type === "contract";
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome da rotina" value={process.name} required maxLength={100} onChange={(e) => set("name", e.target.value)} />
        <Choice label="Tipo de processo" value={process.type} options={PROCESS_TYPES} onChange={(value) => set("type", value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={descriptionId}>Como o trabalho acontece hoje?</Label>
        <Textarea id={descriptionId} required maxLength={500} value={process.description} onChange={(e) => set("description", e.target.value)} placeholder="Descreva as etapas, quem revisa e onde ocorre espera ou retrabalho." />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Gargalo principal" value={process.pain} options={PAINS} onChange={(value) => set("pain", value)} />
        <Field label="Retrabalho (%)" type="number" min={0} max={100} step="any" required value={process.reworkPercent} onChange={(e) => set("reworkPercent", e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Choice label="Período de referência" value={process.period} options={FREQUENCIES} onChange={(value) => set("period", value)} />
        <Field label="Execuções no período" type="number" min={1} max={100000} required value={process.occurrences} onChange={(e) => set("occurrences", e.target.value)} />
        <Field label="Casos por execução" type="number" min={1} max={100000} required value={process.casesPerOccurrence} onChange={(e) => set("casesPerOccurrence", e.target.value)} />
        <Field label="Volume mensal" type="number" min={1} max={1000000} required value={process.monthlyVolume} onChange={(e) => set("monthlyVolume", e.target.value)} />
        <Field label="Minutos por caso" type="number" min={0.1} max={480} step="any" required value={process.minutesPerCase} onChange={(e) => set("minutesPerCase", e.target.value)} />
        <Field label="Custo por hora (R$)" type="number" min={0} max={10000} step="any" required value={process.hourlyCost} onChange={(e) => set("hourlyCost", e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Origem das medidas" value={process.evidence} options={EVIDENCE_LABELS} onChange={(value) => set("evidence", value)} />
        <Field label="Fonte ou janela da medição" value={process.evidenceNote} maxLength={400} onChange={(e) => set("evidenceNote", e.target.value)} />
        <Choice label="Risco se houver erro" value={process.risk} options={LEVELS} onChange={(value) => set("risk", value)} />
        <Choice label="Esforço estimado para implantar" value={process.effort} options={LEVELS} onChange={(value) => set("effort", value)} />
        <Choice label="Dados necessários ao teste" value={process.privacy} options={PRIVACY} onChange={(value) => set("privacy", value)} />
        <Choice label="Integração necessária" value={process.integration} options={INTEGRATIONS} onChange={(value) => set("integration", value)} />
        {document && <Choice label="Formato principal" value={process.format} options={DOCUMENT_FORMATS} onChange={(value) => set("format", value)} />}
        <Field label="Teto mensal de execução (R$, opcional)" type="number" min={0} max={10000000} step="any" value={process.budgetMonthly} onChange={(e) => set("budgetMonthly", e.target.value)} />
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={process.supervision} onChange={(e) => set("supervision", e.target.checked)} />
        Uma pessoa da equipe pode revisar todos os casos do teste.
      </label>
    </>
  );
}

export function IntakeForm({ draft, update, onAnalyze, busy }: {
  draft: IntakeDraft; update: (next: IntakeDraft) => void; busy: boolean;
  onAnalyze: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const setProfile = (field: keyof IntakeDraft["profile"], value: string) => {
    const next = { ...draft, profile: { ...draft.profile, [field]: value } };
    update(field === "sector" ? removeInterviewTransferFields(next, ["sector"]) : next);
  };
  return (
    <form onSubmit={onAnalyze}><fieldset disabled={busy} className="min-w-0 space-y-5">
      <Section title="Perfil da operação" detail="Use descrições gerais e medidas agregadas. Evite nomes de pessoas, documentos ou informações de clientes.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Segmento da empresa" placeholder="Ex.: serviços contábeis" required maxLength={100} value={draft.profile.sector} onChange={(e) => setProfile("sector", e.target.value)} />
          <Field label="Equipe responsável" placeholder="Ex.: operações" required maxLength={100} value={draft.profile.team} onChange={(e) => setProfile("team", e.target.value)} />
        </div>
        <Field label="Qual resultado o gestor quer melhorar?" placeholder="Ex.: reduzir a fila de conferência no fechamento" required maxLength={240} value={draft.profile.objective} onChange={(e) => setProfile("objective", e.target.value)} />
      </Section>
      {draft.processes.map((process, index) => (
        <Section key={process.id} title={draft.processes.length === 1 ? "Rotina em análise" : `Rotina ${index + 1}`}>
          <RoutineFields index={index} process={process} update={(next) => update({ ...draft, processes: draft.processes.map((item) => item.id === process.id ? next : item) })} />
          {draft.processes.length > 1 && (
            <Button type="button" variant="ghost" size="sm" onClick={() => update({ ...draft, processes: draft.processes.filter((item) => item.id !== process.id) })}>
              <Trash2 className="size-4" aria-hidden="true" /> Remover esta rotina
            </Button>
          )}
        </Section>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" disabled={busy || draft.processes.length >= 6} onClick={() => update({ ...draft, processes: [...draft.processes, newProcess()] })}>
          <Plus className="size-4" aria-hidden="true" /> Adicionar rotina
        </Button>
        <Button type="submit" variant="brand" disabled={busy}>
          <ClipboardList className="size-4" aria-hidden="true" /> Analisar operação
        </Button>
      </div>
    </fieldset></form>
  );
}
