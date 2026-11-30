import { Activity, ArrowRight } from "lucide-react";
import Link from "next/link";
import { createDemoEvaluation } from "@/lib/fixtures/demo-evaluation";
import { formatCurrency, reportDecisionLabel } from "@/lib/utils";

const { discovery, metrics, recommendation } = createDemoEvaluation("");

export function LandingHeroViz() {
  const maxCost = Math.max(metrics.baselineCost, metrics.agentCost, 1);

  return (
    <section aria-labelledby="preview-title" className="relative overflow-hidden rounded-3xl bg-[var(--ap-navy)] p-5 text-[var(--ap-ice)] shadow-[0_24px_55px_#08152c24] sm:p-8">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,#225db966,transparent_65%)]" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-[var(--ap-lime)]"><Activity size={18} aria-hidden="true" /> Pulse</span>
          <span className="rounded-full border border-white/25 px-3 py-1 text-xs">Dados fictícios</span>
        </div>
        <h2 id="preview-title" className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
          {discovery.routineLabel}
        </h2>
        <p className="mt-2 text-sm text-[var(--ap-ice)]/75">Custo mensal estimado no teste de exemplo</p>
        <dl className="mt-5 space-y-4">
          {[
            { label: "Rotina atual", cost: metrics.baselineCost, fill: "bg-white/65" },
            { label: "Agente + revisão humana", cost: metrics.agentCost, fill: "bg-[var(--ap-lime)]" },
          ].map(({ label, cost, fill }) => (
            <div key={label}>
              <div className="flex justify-between gap-3 text-sm">
                <dt>{label}</dt><dd className="whitespace-nowrap font-mono font-medium tabular-nums">{formatCurrency(cost)}</dd>
              </div>
              <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div className={"h-full rounded-full " + fill} style={{ width: `${100 * cost / maxCost}%` }} />
              </div>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid grid-cols-2 divide-x divide-white/15 rounded-xl border border-white/15 bg-white/5 py-3">
          <div className="px-3 sm:px-4"><p className="font-mono text-lg font-semibold">{metrics.casesMatched}/{metrics.casesTotal}</p><p className="text-xs text-[var(--ap-ice)]/80">Casos corretos</p></div>
          <div className="px-3 sm:px-4"><p className="font-mono text-lg font-semibold">{metrics.criticalErrors}</p><p className="text-xs text-[var(--ap-ice)]/80">Erros críticos</p></div>
        </div>
        <Link href="/demo" className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg text-sm text-[var(--ap-lime)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
          <span>Recomendação: <strong>{reportDecisionLabel[recommendation]}</strong></span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
