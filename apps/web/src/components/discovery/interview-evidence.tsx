import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { maxInterviewTurnLength, type InterviewField, type InterviewState } from "@/lib/intelligence/interview";

export const interviewFieldLabels = {
  sector: "Segmento",
  teamSize: "Tamanho da equipe",
  process: "Rotina",
  bottleneck: "Gargalo",
  monthlyVolume: "Casos por mês",
  handlingMinutes: "Minutos por caso",
  errors: "Erros",
  tools: "Ferramentas",
  consequence: "Consequência",
  rework: "Retrabalho",
  approval: "Revisão humana",
} satisfies Record<InterviewField, string>;

const origins = {
  declared: "Declarado",
  inferred: "Inferido · confirme",
  confirmed: "Confirmado pelo operador",
} as const;

export function InterviewEvidence({ state, busy, onReview }: {
  state: InterviewState;
  busy: boolean;
  onReview: (field: InterviewField, value: string) => Promise<boolean>;
}) {
  const inputId = useId();
  const [selected, setSelected] = useState<InterviewField | null>(null);
  const [value, setValue] = useState("");
  const fields = (Object.keys(interviewFieldLabels) as InterviewField[])
    .filter((field) => state.facts[field] || state.conflicts[field]);

  return (
    <section id="interview-evidence" tabIndex={-1} aria-label="Evidências da conversa" className="min-w-0 scroll-mt-20 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h3 className="font-display text-base font-semibold">Evidências da conversa</h3>
      {fields.length === 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">As informações identificadas aparecem aqui para conferência.</p>
      ) : (
        <details className="mt-2 text-sm" open>
          <summary className="cursor-pointer rounded-sm py-2 font-medium focus-visible:outline-2 focus-visible:outline-ring">
            {fields.length} {fields.length === 1 ? "item identificado" : "itens identificados"}
          </summary>
          <dl className="divide-y divide-border">
            {fields.map((field) => {
              const fact = state.facts[field];
              const conflict = state.conflicts[field];
              return (
                <div key={field} className="space-y-2 py-3">
                  <dt className="font-medium">{interviewFieldLabels[field]}</dt>
                  {fact && (
                    <>
                      <dd className="break-words">{fact.value}</dd>
                      <dd className="text-xs text-muted-foreground">{origins[fact.origin]} · {evidenceLabel(state, fact.evidenceId)}</dd>
                    </>
                  )}
                  {conflict && (
                    <dd className="break-words rounded-lg bg-warning/10 p-2 text-sm text-warning-foreground">
                      Divergência: {conflict.value} · {evidenceLabel(state, conflict.evidenceId)}
                    </dd>
                  )}
                  <dd>
                    {selected === field ? (
                      <form
                        className="space-y-2"
                        onSubmit={async (event) => {
                          event.preventDefault();
                          if (await onReview(field, value)) setSelected(null);
                        }}
                      >
                        <Label htmlFor={inputId}>Valor revisado</Label>
                        <Textarea id={inputId} value={value} maxLength={maxInterviewTurnLength} onChange={(event) => setValue(event.target.value)} rows={2} />
                        <div className="flex flex-wrap gap-1">
                          <Button size="sm" type="submit" disabled={busy}>Salvar revisão</Button>
                          <Button size="sm" type="button" variant="ghost" onClick={() => setSelected(null)}>Cancelar</Button>
                        </div>
                      </form>
                    ) : (
                      <Button size="sm" type="button" variant="ghost" onClick={() => { setSelected(field); setValue(conflict?.value ?? fact?.value ?? ""); }}>
                        {conflict ? "Resolver divergência" : "Revisar"} · {interviewFieldLabels[field]}
                      </Button>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>
      )}
    </section>
  );
}

export function evidenceLabel(state: InterviewState, id: string) {
  const turn = state.turns.findIndex((candidate) => candidate.id === id);
  return turn >= 0 ? `Registro ${turn + 1}` : "Origem indisponível";
}
