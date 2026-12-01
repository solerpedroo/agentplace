"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CostCompareChart, SavingsProjectionChart } from "@/components/charts/roi-overview";
import { createDemoEvaluation, isDemoScenario } from "@/lib/fixtures/demo-evaluation";
import { getAgent } from "@/lib/fixtures/agents";
import { usePulseHydrated, usePulseStore } from "@/lib/store/pulse-store";
import { downloadTextFile, printReportSection, reportMetricsCsv } from "@/lib/reports/export";
import { formatCurrency, formatMinutes, formatPercent, reportDecisionLabel } from "@/lib/utils";

const demoDate = "2026-11-30T00:00:00.000Z";
const demoExamples = [
  { id: "demo", label: "Contratação" },
  { id: "demo-ajustar", label: "Ajuste" },
  { id: "demo-manter", label: "Manutenção" },
];

const evidenceLabels = {
  declared: "Declarada durante o Discovery",
  observed: "Observada e informada durante o Discovery",
  synthetic: "Premissas sintéticas do exemplo",
};

export default function ReportPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const hydrated = usePulseHydrated();
  const active = usePulseStore((state) => state.report);
  const activeTrial = usePulseStore((state) => state.trial);
  const archived = usePulseStore((state) => Object.values(state.history).find((cycle) => cycle.report?.id === reportId));
  const scenario = reportId === "rep_demo" ? "demo" : reportId;
  const demo = isDemoScenario(scenario) ? createDemoEvaluation(demoDate, scenario) : null;
  const activeMatch = active?.id === reportId;
  const report = demo?.report ?? (activeMatch ? active : archived?.report);
  const trial = demo?.trial ?? (activeMatch ? activeTrial : archived?.trial);

  if (!demo && !hydrated) return <p role="status">Recuperando o relatório deste navegador…</p>;
  if (!report) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl">Relatório não encontrado</h1>
        <p className="text-muted-foreground">Relatórios de trabalho ficam no navegador em que o teste foi concluído.</p>
        <Button asChild><Link href="/app/pulse">Voltar ao Pulse</Link></Button>
        <Button asChild variant="outline" className="ml-2"><Link href="/app/pulse/reports/demo">Ver exemplo</Link></Button>
      </div>
    );
  }

  const { metrics, premises, criteria, recommendation } = report;
  const { economics } = premises;
  const agent = getAgent(report.agentId);
  const positiveCapacity = metrics.minutesSaved >= 0;
  const decisionVariant = recommendation === "hire" ? "success" : recommendation === "adjust" ? "warning" : "outline";
  const decisionTitle = recommendation === "hire" ? "Contratar em piloto supervisionado" : reportDecisionLabel[recommendation];
  const qualityPass = metrics.accuracy >= criteria.minAccuracy && metrics.criticalErrors <= criteria.maxCriticalErrors;
  const capitalPass = metrics.annualRoi === null || metrics.annualRoi > 0;
  const cashPass = metrics.netMonthlySavings > 0 && metrics.netMonthlySavings >= criteria.minMonthlyNetSavings;
  const reasons = [
    `${formatPercent(metrics.accuracy)} de acurácia para a meta de ${formatPercent(criteria.minAccuracy)}`,
    `${metrics.criticalErrors} erro(s) crítico(s) com limite de ${criteria.maxCriticalErrors}`,
    `${formatCurrency(metrics.netMonthlySavings)} por mês de resultado líquido projetado para a meta de ${formatCurrency(criteria.minMonthlyNetSavings)} e saldo positivo`,
  ];

  return (
    <div id="report-print-root" className="mx-auto max-w-5xl space-y-7">
      <header className="space-y-3">
        <p className="text-sm font-medium text-brand">Pulse · Relatório de impacto</p>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">{agent?.name ?? "Triagem documental"}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {demo ? "Exemplo público com dados sintéticos. " : "Sessão local com amostra sintética. "}
          O teste avalia um perfil de triagem por regras executado no navegador. A decisão indica se vale levar a hipótese a um piloto com o fornecedor.
        </p>
        {demo && (
          <nav aria-label="Cenários demonstrativos" className="flex flex-wrap gap-2">
            {demoExamples.map((example) => (
              <Button asChild key={example.id} size="sm" variant={example.id === scenario ? "secondary" : "outline"}>
                <Link aria-current={example.id === scenario ? "page" : undefined} href={`/app/pulse/reports/${example.id}`}>{example.label}</Link>
              </Button>
            ))}
          </nav>
        )}
      </header>

      <section aria-labelledby="recommendation-title" className="space-y-3 rounded-xl border border-border bg-card p-5">
        <Badge variant={decisionVariant}>Recomendação</Badge>
        <h2 id="recommendation-title" className="font-display text-xl font-semibold">{decisionTitle}</h2>
        <p className="text-sm text-muted-foreground">
          {qualityPass ? "O perfil atingiu os critérios de qualidade." : "O perfil ficou abaixo dos critérios de qualidade."}{" "}
          {cashPass ? "A projeção atingiu a meta financeira." : "A projeção ficou abaixo da meta financeira."}
          {!capitalPass && " A projeção também indica retorno acumulado igual ou inferior a zero em 12 meses."}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {reasons.map((reason) => <li key={reason}>{reason}</li>)}
        </ul>
        {report.opportunityEvidence && <p className="border-t pt-3 text-sm text-muted-foreground">{report.opportunityEvidence}</p>}
        <div className="space-y-1 text-sm text-muted-foreground">
          <p><strong>Erro inaceitável do gestor</strong> · {report.unacceptableError}</p>
          <p>O operador sinalizou {metrics.operatorCriticalErrors} caso(s) durante a revisão. Casos sinalizados pelo avaliador e pelo operador são contados uma vez.</p>
        </div>
      </section>

      <section aria-labelledby="impact-title" className="space-y-4">
        <h2 id="impact-title" className="font-display text-xl font-semibold">Impacto operacional e financeiro</h2>
        <dl className="grid gap-4 border-y py-4 sm:grid-cols-2 lg:grid-cols-4">
          <Figure label={positiveCapacity ? "Capacidade liberada por mês" : "Esforço adicional por mês"} value={formatMinutes(Math.abs(metrics.minutesSaved))} />
          <Figure label="Potencial líquido mensal" value={formatCurrency(metrics.potentialMonthlySavings)} />
          <Figure label="Resultado mensal projetado" value={formatCurrency(metrics.netMonthlySavings)} />
          <Figure label="Economia realizada" value="A medir na operação" />
        </dl>
        <p className="text-sm text-muted-foreground">O potencial considera converter toda a capacidade em valor financeiro. A projeção aplica a parcela informada de {formatPercent(economics.realizableShare, 0)} sobre a capacidade liberada e deduz os custos recorrentes. O executor mediu tempo de máquina. O esforço humano usado na projeção foi informado como premissa.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <figure className="rounded-xl border bg-card p-4">
            <figcaption className="font-medium">Custo econômico mensal estimado</figcaption>
            <div className="mt-2 h-52"><CostCompareChart report={report} /></div>
            <p className="text-xs text-muted-foreground">Rotina atual {formatCurrency(metrics.baselineCost)} · Operação assistida {formatCurrency(metrics.agentCost)}</p>
          </figure>
          <figure className="rounded-xl border bg-card p-4">
            <figcaption className="font-medium">Fluxo de caixa projetado em seis meses</figcaption>
            <div className="mt-2 h-52"><SavingsProjectionChart report={report} /></div>
            <p className="text-xs text-muted-foreground">Investimento inicial {formatCurrency(metrics.initialInvestment)} · Saldo mensal {formatCurrency(metrics.netMonthlySavings)}</p>
          </figure>
        </div>
      </section>

      <section aria-labelledby="premises-title" className="space-y-3 rounded-xl border bg-card p-5">
        <h2 id="premises-title" className="font-display text-xl font-semibold">Premissas e evidências</h2>
        <dl className="divide-y text-sm">
          <Row label="Amostra" value={`${metrics.casesTotal} sintéticos · ${trial?.datasetVersion ?? "versão indisponível"}`} />
          <Row label="Executor" value={trial?.executorVersion ?? "versão indisponível"} />
          {trial?.execution && (
            <Row label="Execução" value={`${trial.execution.id} · ${trial.execution.elapsedMs.toFixed(1)} ms medidos`} />
          )}
          <Row label="Modelo financeiro" value={report.financialModel} />
          <Row label="Origem da baseline" value={premises.baselineEvidence ? evidenceLabels[premises.baselineEvidence] : "Origem não registrada"} />
          <Row label="Baseline mensal" value={`${premises.monthlyVolume} documentos × ${premises.baselineMinutesPerCase} min · ${formatCurrency(premises.baselineHourlyCost)}/h`} />
          <Row label="Tempo humano com triagem por caso" value={`${economics.humanMinutesPerCase} min`} />
          <Row label="Preço de catálogo por documento" value={new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(premises.agentPricePerUnit)} />
          <Row label="Custos recorrentes projetados" value={`${formatCurrency(metrics.recurringMonthlyCost)}/mês`} />
          <Row label="Investimento inicial" value={formatCurrency(metrics.initialInvestment)} />
          <Row label="ROI projetado em 12 meses" value={metrics.annualRoi == null ? "Sem desembolso para calcular" : formatPercent(metrics.annualRoi)} />
          <Row label="Payback do investimento inicial" value={metrics.initialInvestment === 0 ? "Sem investimento inicial" : metrics.paybackDays == null ? "Sem recuperação nas premissas atuais" : `${metrics.paybackDays} dias estimados`} />
        </dl>
        <p className="text-xs text-muted-foreground">O ROI divide o saldo financeiro dos 12 meses após o investimento pelo total desembolsado no período. O payback divide o investimento inicial pelo saldo líquido mensal.</p>
        <p className="text-sm text-muted-foreground">{report.narrative}</p>
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        {activeMatch && !demo && recommendation === "hire" && <Button asChild><Link href="/app/pulse/hire">Registrar intenção de contratação</Link></Button>}
        <Button type="button" variant="outline" onClick={() => printReportSection("report-print-root")}>Imprimir / PDF</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            downloadTextFile(
              `${report.id}-metrics.csv`,
              reportMetricsCsv(report, { demo: Boolean(demo), datasetVersion: trial?.datasetVersion }),
            )
          }
        >
          Exportar CSV
        </Button>
        <Button asChild variant="outline"><Link href="/app/pulse/discovery">Abrir Discovery</Link></Button>
        {!demo && trial && <Button asChild variant="outline"><Link href={`/app/pulse/trials/${trial.id}`}>Ver execução e revisões</Link></Button>}
      </div>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs font-medium text-muted-foreground">{label}</dt><dd className="mt-1 font-mono text-lg font-semibold">{value}</dd></div>;
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 py-2"><dt className="text-muted-foreground">{label}</dt><dd className="min-w-0 break-words text-right font-medium">{value}</dd></div>;
}
