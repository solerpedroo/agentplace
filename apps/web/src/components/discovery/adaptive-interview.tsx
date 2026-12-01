import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ListChecks, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  advanceInterview, emptyInterview, interviewSchema, interviewStatus, maxInterviewTurnLength, maxInterviewTurns,
  reviewInterview, syntheticInterviewOpening, type InterviewField, type InterviewState,
} from "@/lib/intelligence/interview";
import { hasInterviewTransfer } from "@/lib/discovery/interview-draft";
import { evidenceLabel, InterviewEvidence } from "./interview-evidence";

const storageKey = "agentplace-adaptive-interview-v1";

export function AdaptiveInterview({ onBack, onApply }: {
  onBack: () => void;
  onApply: (state: InterviewState) => void;
}) {
  const responseId = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const saved = useRef<string | null>(null);
  const saving = useRef(false);
  const [state, setState] = useState<InterviewState | null>(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState("");
  const [storageConflict, setStorageConflict] = useState(false);

  useEffect(() => {
    try {
      saved.current = localStorage.getItem(storageKey);
      setState(saved.current === null ? emptyInterview() : interviewSchema.parse(JSON.parse(saved.current)));
    } catch {
      setState(emptyInterview());
      setIssue("O registro anterior não pôde ser lido. Você pode continuar a entrevista nesta tela.");
    }
  }, []);

  async function commit(next: InterviewState, clear = false) {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    setIssue("");
    try {
      const persist = () => {
        if (saved.current !== localStorage.getItem(storageKey)) return false;
        const raw = clear ? null : JSON.stringify(next);
        if (raw === null) localStorage.removeItem(storageKey);
        else localStorage.setItem(storageKey, raw);
        saved.current = raw;
        return true;
      };
      const persisted = navigator.locks ? await navigator.locks.request(storageKey, persist) : persist();
      if (!persisted) {
        setStorageConflict(true);
        setIssue("Outra aba atualizou a entrevista. Esta resposta continua no campo até você recarregar o registro salvo.");
        return false;
      }
    } catch {
      setIssue("O navegador recusou o armazenamento. A alteração ficará disponível enquanto esta tela estiver aberta.");
    } finally {
      saving.current = false;
      setBusy(false);
    }
    setState(next);
    return true;
  }

  function reload() {
    try {
      const raw = localStorage.getItem(storageKey);
      const restored = raw === null ? emptyInterview() : interviewSchema.parse(JSON.parse(raw));
      saved.current = raw;
      setState(restored);
      setStorageConflict(false);
      setIssue("");
    } catch {
      setIssue("O registro da entrevista não pôde ser recarregado.");
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!state || !answer.trim()) return;
    const next = advanceInterview(state, answer.trim());
    if (next === state) {
      setIssue("Confira o limite de respostas ou reformule pelo formulário de diagnóstico.");
      return;
    }
    if (await commit(next)) {
      setAnswer("");
      input.current?.focus();
    }
  }

  async function review(field: InterviewField, value: string) {
    if (!state) return false;
    const next = reviewInterview(state, field, value);
    if (next === state) {
      setIssue("Confira o formato da informação e o limite de registros da entrevista.");
      return false;
    }
    return commit(next);
  }

  if (!state) return <p role="status" className="text-sm text-muted-foreground">Recuperando a entrevista deste navegador…</p>;
  const status = interviewStatus(state);
  const atLimit = state.turns.length >= maxInterviewTurns;
  const needsReview = status.conflicts.length > 0;

  return (
    <section className="space-y-4" aria-labelledby="adaptive-interview-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="adaptive-interview-title" className="font-display text-xl font-semibold">Entrevista guiada</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Descreva uma rotina com medidas agregadas. As respostas ficam neste navegador. Use dados sintéticos ou descrições sem nomes, arquivos ou identificadores.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={onBack}>Voltar ao formulário</Button>
      </div>
      {issue && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 p-3 text-sm">
          <p>{issue}</p>
          {storageConflict && <Button type="button" size="sm" variant="outline" onClick={reload}>Recarregar entrevista salva</Button>}
        </div>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-start gap-3 rounded-xl bg-muted/50 p-4">
            <MessageSquareText className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
            <div className="min-w-0 space-y-1 text-sm" aria-live="polite">
              <p className="font-medium">{state.turns.length === 0 ? "Comece pela história da rotina" : status.ready ? "Evidências prontas para revisar" : "Próxima pergunta"}</p>
              <p className="leading-relaxed text-muted-foreground">
                {state.turns.length === 0
                  ? "Qual é seu segmento e o que acontece em uma rotina que toma tempo da equipe? Inclua volume ou tempo por caso, caso conheça."
                  : status.question?.text ?? "Confira as informações identificadas e complemente as medidas no formulário."}
              </p>
            </div>
          </div>
          {needsReview && (
            <Button asChild variant="outline" size="sm">
              <a href="#interview-evidence">Conferir versões registradas <ArrowRight className="size-4" aria-hidden="true" /></a>
            </Button>
          )}
          {!atLimit && !needsReview && (
            <form className="space-y-2" onSubmit={send}>
              <Label htmlFor={responseId}>{state.turns.length === 0 ? "Descreva sua operação" : "Sua resposta"}</Label>
              <Textarea
                ref={input} id={responseId} value={answer} maxLength={maxInterviewTurnLength} rows={4}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder={state.turns.length === 0 ? "Ex.: Somos do setor contábil e conferimos documentos todos os dias." : undefined}
              />
              <Button disabled={busy || !answer.trim()} type="submit">Registrar resposta <ArrowRight className="size-4" aria-hidden="true" /></Button>
              {state.turns.length === 0 && !answer.trim() && (
                <Button className="ml-1" type="button" variant="ghost" size="sm" onClick={() => setAnswer(syntheticInterviewOpening)}>
                  Usar exemplo contábil
                </Button>
              )}
            </form>
          )}
          {atLimit && <p role="status" className="text-sm text-muted-foreground">Limite de registros desta entrevista. Continue pelo formulário para complementar a análise.</p>}
          {state.turns.length > 0 && (
            <details className="border-t border-border pt-3 text-sm">
              <summary className="cursor-pointer rounded-sm py-1 font-medium focus-visible:outline-2 focus-visible:outline-ring">Respostas registradas</summary>
              <ol className="mt-2 max-h-64 space-y-3 overflow-y-auto">
                {state.turns.map(({ id, text }, index) => (
                  <li key={id} className="break-words rounded-lg bg-muted/40 p-3">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">Registro {index + 1}</span>{text}
                  </li>
                ))}
              </ol>
              <Button
                type="button" size="sm" variant="ghost" className="mt-2 text-destructive" disabled={busy}
                onClick={async () => {
                  if (window.confirm("Apagar a entrevista salva neste navegador?") && await commit(emptyInterview(), true)) setAnswer("");
                }}
              >
                Apagar entrevista
              </Button>
            </details>
          )}
        </div>
        <InterviewEvidence state={state} busy={busy} onReview={review} />
      </div>
      {status.hypotheses.length > 0 && (
        <section aria-label="Hipóteses da entrevista" className="rounded-xl border border-border bg-card p-4 text-sm">
          <h3 className="font-semibold">Hipóteses para verificar</h3>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {status.hypotheses.map(({ label, evidenceIds }) => (
              <li key={label}>{label} · {evidenceIds.map((id) => evidenceLabel(state, id)).join(", ")}</li>
            ))}
          </ul>
        </section>
      )}
      {hasInterviewTransfer(state) && (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="brand" onClick={() => onApply(state)}>
            <ListChecks className="size-4" aria-hidden="true" /> Revisar no formulário
          </Button>
          <p className="text-sm text-muted-foreground">Preenche campos em branco do perfil e da primeira rotina. Você confirma as informações antes do diagnóstico.</p>
        </div>
      )}
    </section>
  );
}
