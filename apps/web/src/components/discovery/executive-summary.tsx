import { ArrowUpRight } from "lucide-react";
import type { Opportunity } from "@/lib/discovery/diagnostic";

export function ExecutiveDiagnosisSummary({ opportunities, approved }: {
  opportunities: Opportunity[];
  approved: boolean;
}) {
  const priority = opportunities.find(({ status }) => status === "ready");
  const ready = opportunities.filter(({ status }) => status === "ready").length;
  const pending = opportunities.filter(({ status }) => status === "clarify").length;
  const keep = opportunities.filter(({ status }) => status === "no_need").length;
  const blocked = opportunities.length - ready - pending - keep;
  const title = pending > 0
    ? "Esclareça as pendências antes de decidir"
    : priority
      ? "Prioridade para investigação"
      : keep === opportunities.length
        ? "Mantenha o processo atual"
        : "Nenhum teste indicado com os dados atuais";

  return (
    <section aria-labelledby="decision-summary" className="rounded-2xl bg-pulse-surface p-5 text-pulse-text sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1 basis-56">
          <h3 id="decision-summary" className="font-display text-xl font-semibold">{title}</h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-pulse-text/85">
            {pending > 0
              ? `${pending} ${pending === 1 ? "rotina precisa" : "rotinas precisam"} de revisão antes da aprovação.`
              : priority
                ? priority.process.name
                : "Confira as justificativas nas rotinas analisadas."}
          </p>
          {priority && pending === 0 && (
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-pulse-text/85">
              {approved
                ? "Verifique os requisitos e as opções de experimentação para esta rotina."
                : "Revise as evidências e aprove o diagnóstico para consultar a compatibilidade do catálogo."}
            </p>
          )}
        </div>
        {priority && (
          <a href={`#routine-${priority.process.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-medium text-pulse-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-pulse-accent">
            Ver rotina priorizada <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-pulse-text/25 pt-4 sm:grid-cols-4">
        {[
          { label: "Para investigar", value: ready },
          { label: "A esclarecer", value: pending },
          { label: "Manter", value: keep },
          { label: "Inviáveis no piloto", value: blocked },
        ].map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse gap-1">
            <dt className="text-xs text-pulse-text/85">{label}</dt>
            <dd className="font-display text-2xl font-semibold leading-none">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
