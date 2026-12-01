"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, FlaskConical, ListChecks, MessageSquareText, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdaptiveInterview } from "@/components/discovery/adaptive-interview";
import { DiagnosisReview } from "@/components/discovery/diagnosis-review";
import { IntakeForm } from "@/components/discovery/intake-form";
import { TrialSetup } from "@/components/discovery/trial-setup";
import { readCheckpoint, saveCheckpoint, toDraft } from "@/lib/discovery/checkpoint";
import { diagnose, newProcess, parseIntake, type Intake, type IntakeDraft, type Opportunity } from "@/lib/discovery/diagnostic";
import { syntheticIntake } from "@/lib/discovery/example";
import { mergeInterviewDraft } from "@/lib/discovery/interview-draft";
import { assessCatalog } from "@/lib/discovery/recommendations";
import { usePulseStore } from "@/lib/store/pulse-store";
import type { DiscoveryInput } from "@/lib/types";

const steps = [
  { id: "intake", label: "Entrevista", icon: ListChecks },
  { id: "review", label: "Diagnóstico", icon: ScanSearch },
  { id: "trial", label: "Experimentação", icon: FlaskConical },
] as const;
type Step = (typeof steps)[number]["id"];

export default function DiscoveryPage() {
  const router = useRouter();
  const beginTrial = usePulseStore((state) => state.beginTrial);
  const currentTrial = usePulseStore((state) => state.trial);
  const [step, setStep] = useState<Step>("intake");
  const [draft, setDraft] = useState<IntakeDraft | null>(null);
  const [intake, setIntake] = useState<Intake | null>(null);
  const [approved, setApproved] = useState(false);
  const [edited, setEdited] = useState(false);
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewApplied, setInterviewApplied] = useState(false);
  const [selection, setSelection] = useState<{ opportunity: Opportunity; agentId: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const revision = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const checkpoint = readCheckpoint();
      if (checkpoint) {
        revision.current = checkpoint.revision;
        setDraft(toDraft(checkpoint.intake));
        setIntake(checkpoint.intake);
        setApproved(checkpoint.approvedAt !== null);
        setStep("review");
        return;
      }
    } catch {
      setError("O diagnóstico salvo não pôde ser lido. Verifique o armazenamento local deste navegador.");
    }
    setDraft({ profile: { sector: "", team: "", objective: "" }, processes: [newProcess()] });
  }, []);

  function go(next: Step) {
    setStep(next);
    heading.current?.focus();
  }

  async function persist(value: Intake, approve: boolean) {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await saveCheckpoint(value, approve ? new Date().toISOString() : null, revision.current);
      if (!next) {
        setError("Outra aba atualizou o diagnóstico. Suas alterações desta tela foram mantidas. Reabra o diagnóstico salvo em outra aba para conferir antes de continuar.");
        return false;
      }
      revision.current = next;
      return true;
    } catch {
      setError("O diagnóstico não pôde ser salvo neste navegador.");
      return false;
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const parsed = parseIntake(draft);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const index = issue?.path[1];
      setError(typeof index === "number"
        ? `Confira os valores e campos obrigatórios da rotina ${index + 1}.`
        : "Preencha o perfil da operação e inclua ao menos uma rotina.");
      return;
    }
    if (await persist(parsed.data, false)) {
      setIntake(parsed.data);
      setApproved(false);
      go("review");
    }
  }

  const opportunities = intake ? diagnose(intake) : [];

  async function approveDiagnosis() {
    if (!intake || opportunities.some(({ status }) => status === "clarify")) return;
    if (await persist(intake, true)) {
      setApproved(true);
      heading.current?.focus();
    }
  }

  function configure(opportunity: Opportunity, agentId: string) {
    setError("");
    setSelection({ opportunity, agentId });
    go("trial");
  }

  async function startTrial(input: DiscoveryInput) {
    try {
      if (readCheckpoint()?.revision !== revision.current || !approved) {
        setError("O diagnóstico mudou em outra aba. Reabra o diagnóstico salvo para validar o teste.");
        return;
      }
      if (!selection || !assessCatalog(selection.opportunity).eligible.some(({ agent, canTrial }) => agent.id === input.agentId && canTrial)) {
        setError("O agente não é elegível para o executor local nesta rotina.");
        return;
      }
      if (selection.opportunity.process.risk === "high" && input.criteria?.maxCriticalErrors !== 0) {
        setError("Rotinas de alto risco exigem zero erros críticos no teste.");
        return;
      }
      const trial = await beginTrial(input);
      if (!trial) {
        setError(usePulseStore.getState().storageIssue ? "" : "Não foi possível iniciar o teste. Confira os critérios e se já existe um teste em andamento.");
        return;
      }
      router.push(`/app/pulse/trials/${trial.id}`);
    } catch {
      setError("O teste não pôde ser salvo no armazenamento local deste navegador.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h1 ref={heading} tabIndex={-1} className="font-display text-3xl font-semibold tracking-tight outline-none sm:text-4xl">Pulse Discovery</h1>
          <p className="max-w-2xl text-muted-foreground">Entenda onde sua equipe perde tempo, documente as evidências e decida se vale testar uma automação.</p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/workspace">Workspace empresarial <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </Button>
      </header>
      <p role="note" className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        Entrevista, diagnóstico e experimento neste navegador são trabalho local ou sintético. Não constituem laudo certificado até revisão e cópia explícita em um workspace autorizado.
      </p>
      <ol aria-label="Etapas do Pulse Discovery" className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-muted/40 p-1.5 sm:gap-2">
        {steps.map(({ id, label, icon: Icon }) => (
          <li key={id} aria-current={id === step ? "step" : undefined} className={id === step
            ? "flex min-w-0 flex-col items-center gap-1 rounded-lg bg-card px-1 py-2 text-center text-xs font-semibold shadow-sm sm:flex-row sm:justify-center sm:gap-2 sm:text-sm"
            : "flex min-w-0 flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs text-muted-foreground sm:flex-row sm:justify-center sm:gap-2 sm:text-sm"}>
            <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
          </li>
        ))}
      </ol>
      {error && (
        <div role="alert" className="space-y-2 rounded-xl border border-destructive/50 p-4 text-sm">
          <p>{error}</p>
          {currentTrial && currentTrial.status !== "completed" && <Link className="inline-block font-medium underline" href={`/app/pulse/trials/${currentTrial.id}`}>Retomar teste em andamento</Link>}
        </div>
      )}
      {!draft && <p role="status" className="text-sm text-muted-foreground">Carregando diagnóstico deste navegador…</p>}
      {step === "intake" && draft && (interviewOpen ? (
        <AdaptiveInterview
          onBack={() => { setInterviewOpen(false); heading.current?.focus(); }}
          onApply={(state) => {
            setDraft((current) => current ? mergeInterviewDraft(current, state) : current);
            setInterviewOpen(false);
            setInterviewApplied(true);
            setEdited(true);
            heading.current?.focus();
          }}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 sm:px-4">
            <div className="flex min-w-0 items-start gap-2">
              <MessageSquareText className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
              <p className="text-sm">Comece pela conversa ou preencha as informações diretamente no formulário.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setInterviewOpen(true)}>Abrir entrevista guiada</Button>
            {!edited && !intake && (
              <Button type="button" variant="ghost" size="sm" onClick={() => { setDraft(syntheticIntake()); setEdited(true); }}>
                <FlaskConical className="size-4" aria-hidden="true" /> Preencher exemplo sintético
              </Button>
            )}
          </div>
          {interviewApplied && (
            <p role="status" className="rounded-lg bg-muted/50 p-3 text-sm">Os campos em branco foram preenchidos onde havia informações da entrevista. Revise as sugestões e complete a baseline.</p>
          )}
          <IntakeForm draft={draft} update={(value) => { setDraft(value); setEdited(true); }} onAnalyze={analyze} busy={busy} />
        </>
      ))}
      {step === "review" && intake && (
        <DiagnosisReview
          profile={intake.profile} opportunities={opportunities} approved={approved} busy={busy} onApprove={approveDiagnosis}
          onEdit={() => { setError(""); go("intake"); }} onConfigure={configure}
        />
      )}
      {step === "trial" && selection && (
        <TrialSetup
          opportunity={selection.opportunity} agentId={selection.agentId} onStart={startTrial}
          onBack={() => { setError(""); go("review"); }}
        />
      )}
    </div>
  );
}
