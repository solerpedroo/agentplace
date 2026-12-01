"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Activity, Store, FileBarChart2, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { KpiStat } from "@/components/charts/kpi-stat";
import { AgentCompareChart } from "@/components/charts/agent-compare-chart";
import {
  CostCompareChart,
  CaseOutcomePie,
  SavingsProjectionChart,
} from "@/components/charts/roi-overview";
import { usePulseStore } from "@/lib/store/pulse-store";
import { getAgent } from "@/lib/fixtures/agents";
import { formatCurrency, formatPercent, reportDecisionLabel, trialStatusLabel } from "@/lib/utils";

function WorkspaceEntry() {
  const search = useSearchParams();
  const router = useRouter();
  const legacyDemo = search.get("demo") === "1";

  useEffect(() => {
    if (legacyDemo) router.replace("/app/pulse/reports/demo");
  }, [legacyDemo, router]);

  return legacyDemo ? <p role="status">Abrindo relatório de exemplo…</p> : <WorkspaceHomeInner />;
}

function WorkspaceHomeInner() {
  const discovery = usePulseStore((s) => s.discovery);
  const trial = usePulseStore((s) => s.trial);
  const report = usePulseStore((s) => s.report);
  const hire = usePulseStore((s) => s.hire);
  const history = usePulseStore((s) => s.history);
  const agent = discovery ? getAgent(discovery.agentId) : null;
  const archivedCycles = Object.values(history)
    .flatMap(({ trial: pastTrial, discovery: pastDiscovery, report: pastReport }) =>
      pastTrial && pastDiscovery ? [{ pastTrial, pastDiscovery, pastReport }] : [],
    )
    .reverse();

  const nextStep = !discovery
    ? {
        title: "Descubra onde a automação pode ajudar",
        body: "Mapeie uma rotina, identifique gargalos e compare oportunidades antes de testar um agente.",
        href: "/app/pulse/discovery",
        cta: "Começar diagnóstico",
      }
    : trial?.status !== "completed"
      ? {
          title: trial ? "Continue o teste do agente" : "Inicie o teste do agente",
          body: trial
            ? "Confira as respostas e conclua a revisão para gerar o relatório."
            : "A configuração está pronta. Abra o diagnóstico para iniciar o teste.",
          href: trial
            ? `/app/pulse/trials/${trial.id}`
            : "/app/pulse/discovery",
          cta: trial ? "Abrir teste" : "Abrir diagnóstico",
        }
      : report
        ? {
            title: "Confira o resultado do teste",
            body: "Veja os erros, a economia estimada e a recomendação antes de decidir sobre a contratação.",
            href: `/app/pulse/reports/${report.id}`,
            cta: "Ver relatório",
          }
        : {
            title: "Marketplace",
            body: "Compare agentes e limites antes do próximo teste.",
            href: "/app/marketplace",
            cta: "Ver catálogo",
          };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
            Sua área de trabalho
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Visão geral
          </h1>
          <p className="max-w-xl text-muted-foreground">
            Acompanhe sua operação, do diagnóstico à decisão de investimento.
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-col gap-5 rounded-2xl bg-[var(--ap-pulse-surface)] p-6 text-[var(--ap-pulse-text)] shadow-sm md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h2 className="font-display text-2xl font-semibold">{nextStep.title}</h2>
          <p className="mt-2 max-w-xl text-sm text-[var(--ap-ice)]/85">
            {nextStep.body}
          </p>
        </div>
        <Button asChild size="lg" className="w-fit bg-[var(--ap-ice)] text-[var(--ap-navy)] hover:bg-white">
          <Link href={nextStep.href}>
            {nextStep.cta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </motion.div>

      <ol aria-label="Progresso do teste" className="grid gap-2 sm:grid-cols-3">
        {[
          { name: "Diagnosticar", detail: "Rotina e oportunidades", done: Boolean(discovery), current: !discovery },
          { name: "Testar", detail: "Execução e revisão", done: trial?.status === "completed", current: Boolean(discovery) && trial?.status !== "completed" },
          { name: "Decidir", detail: "Relatório e recomendação", done: Boolean(hire), current: Boolean(report) && !hire },
        ].map((stage, index) => (
          <li key={stage.name} aria-current={stage.current ? "step" : undefined}
            className={`flex items-center gap-3 rounded-xl border p-3 ${stage.current ? "border-brand/45 bg-brand/5" : "border-border bg-card"}`}>
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm ${stage.current ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground"}`}>
              {stage.done ? <CircleCheck className="size-4" aria-label="Concluído" /> : index + 1}
            </span>
            <div><p className="text-sm font-semibold">{stage.name}</p><p className="text-xs text-muted-foreground">{stage.detail}</p></div>
          </li>
        ))}
      </ol>

      {report ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiStat
              label="Casos corretos"
              value={formatPercent(report.metrics.accuracy)}
              hint={`${report.metrics.casesMatched}/${report.metrics.casesTotal} casos`}
              tone="brand"
              delay={0.05}
            />
            <KpiStat
              label="Erros críticos"
              value={String(report.metrics.criticalErrors)}
              tone={report.metrics.criticalErrors ? "danger" : "success"}
              delay={0.1}
            />
            <KpiStat
              label="Economia líquida projetada / mês"
              value={formatCurrency(report.metrics.netMonthlySavings)}
              tone={report.metrics.netMonthlySavings > 0 ? "success" : "default"}
              delay={0.15}
            />
            <KpiStat
              label="Decisão"
              value={reportDecisionLabel[report.recommendation]}
              hint={hire ? "contratação solicitada" : agent?.name}
              tone="brand"
              delay={0.2}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <div className="panel-glass rounded-3xl p-5 lg:col-span-3">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-display text-lg font-semibold">
                    Custo mensal
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Rotina atual comparada com o agente
                  </p>
                </div>
                <Badge variant="outline">ROI</Badge>
              </div>
              <div className="h-64">
                <CostCompareChart report={report} />
              </div>
            </div>
            <div className="panel-glass rounded-3xl p-5 lg:col-span-2">
              <p className="font-display text-lg font-semibold">
                Desfecho dos casos
              </p>
              <p className="mb-2 text-xs text-muted-foreground">
                Acertos, divergências e erros críticos
              </p>
              <div className="h-56">
                <CaseOutcomePie results={trial?.results ?? []} />
              </div>
            </div>
          </div>

          <div className="panel-glass rounded-3xl p-5">
            <div className="mb-4">
              <p className="font-display text-lg font-semibold">
                Projeção de economia (6 meses)
              </p>
              <p className="text-xs text-muted-foreground">
                Estimativa baseada no resultado do teste
              </p>
            </div>
            <div className="h-56">
              <SavingsProjectionChart report={report} />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <StatusPill
              icon={Store}
              label="Agente"
              value={agent?.name ?? "Nenhum selecionado"}
              href="/app/marketplace"
            />
            <StatusPill
              icon={Activity}
              label="Teste"
              value={
                trial
                  ? trialStatusLabel[trial.status]
                  : discovery
                    ? "aguardando"
                    : "—"
              }
              href={trial ? `/app/pulse/trials/${trial.id}` : "/app/pulse"}
            />
            <StatusPill
              icon={FileBarChart2}
              label="Relatório"
              value="Disponível após a revisão"
              href="/app/pulse"
            />
          </div>

          <div className="panel-glass rounded-3xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-lg font-semibold">
                  Comparativo do catálogo
                </p>
                <p className="text-xs text-muted-foreground">
                  Precisão informada pelos fornecedores e preço dos agentes de exemplo
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/app/marketplace">Ver catálogo</Link>
              </Button>
            </div>
            <div className="h-72">
              <AgentCompareChart />
            </div>
          </div>
        </>
      )}

      {discovery && (
        <div className="panel-glass rounded-3xl p-6">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-lg font-semibold">Diagnóstico atual</p>
            <Badge variant="secondary">{discovery.routineLabel}</Badge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {discovery.successCriteria}
          </p>
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
            <Meta label="Amostra" value={`${discovery.sampleSize} casos`} />
            <Meta label="Volume / mês" value={String(discovery.monthlyVolume)} />
            <Meta
              label="Rotina atual"
              value={`${discovery.baselineMinutesPerCase} min · R$ ${discovery.baselineHourlyCost}/h`}
            />
          </div>
        </div>
      )}

      {archivedCycles.length > 0 && (
        <section aria-labelledby="cycle-history-heading" className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 id="cycle-history-heading" className="font-display text-lg">Histórico de ciclos</h2>
          <ul className="mt-3 divide-y divide-border">
            {archivedCycles.map(({ pastTrial, pastDiscovery, pastReport }) => {
              const href = pastReport
                ? `/app/pulse/reports/${pastReport.id}`
                : `/app/pulse/trials/${pastTrial.id}`;
              const status = pastReport
                ? reportDecisionLabel[pastReport.recommendation]
                : trialStatusLabel[pastTrial.status];
              return (
                <li key={pastTrial.id}>
                  <Link
                    href={href}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-2 py-3 text-sm focus-visible:outline-2 focus-visible:outline-ring hover:bg-accent/60"
                  >
                    <span className="font-medium">{pastDiscovery.routineLabel}</span>
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      {status}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatusPill({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <Link href={href} className="panel-glass block rounded-2xl p-5 transition hover:border-brand/40">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4" />
        <span className="text-[11px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 font-display text-xl font-semibold">{value}</p>
    </Link>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/60 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 font-medium">{value}</p>
    </div>
  );
}

export default function WorkspaceHome() {
  return (
    <Suspense fallback={<p role="status">Carregando área de trabalho…</p>}>
      <WorkspaceEntry />
    </Suspense>
  );
}
