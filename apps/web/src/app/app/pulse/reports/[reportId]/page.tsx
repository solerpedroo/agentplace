"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { getAgent } from "@/lib/fixtures/agents";
import { usePulseStore } from "@/lib/store/pulse-store";
import {
  formatCurrency,
  formatMinutes,
  formatPercent,
} from "@/lib/utils";
import { reportDecisionLabel } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KpiStat } from "@/components/charts/kpi-stat";
import {
  CaseOutcomePie,
  CostCompareChart,
  EffortCompareChart,
  SavingsProjectionChart,
} from "@/components/charts/roi-overview";

export default function ReportPage() {
  const params = useParams<{ reportId: string }>();
  const report = usePulseStore((s) => s.report);
  const trial = usePulseStore((s) => s.trial);
  const setNarrative = usePulseStore((s) => s.setNarrative);
  const [loadingNarrative, setLoadingNarrative] = useState(false);

  if (!report || (params.reportId !== report.id && params.reportId !== "demo")) {
    return (
      <div className="mx-auto max-w-lg space-y-6 py-8">
        <div className="panel-glass rounded-3xl p-6 md:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
            Relatório
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold md:text-3xl">
            Relatório não encontrado
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Este ID não tem evidência no workspace. A forma mais rápida de
            entender o Pulse é a demo guiada (~2 min): Marketplace → Trial →
            ROI.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/demo">Abrir demo guiada</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/app/pulse">Hub Pulse</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Ou conclua um trial no Discovery para gerar um relatório próprio.
          </p>
        </div>
      </div>
    );
  }

  const agent = getAgent(report.agentId);
  const m = report.metrics;

  const recVariant =
    report.recommendation === "hire"
      ? "success"
      : report.recommendation === "adjust"
        ? "warning"
        : "outline";

  async function refreshNarrative() {
    if (!report) return;
    const current = report;
    setLoadingNarrative(true);
    try {
      const res = await fetch("/api/report/narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentName: agent?.name,
          metrics: m,
          recommendation: current.recommendation,
          premises: current.premises,
        }),
      });
      const data = await res.json();
      if (data.narrative) {
        setNarrative(data.narrative);
        toast.success(
          data.source === "groq" ? "Narrativa via Groq" : "Narrativa fallback",
        );
      }
    } catch {
      toast.error("Falha ao gerar narrativa");
    } finally {
      setLoadingNarrative(false);
    }
  }

  const insights = [
    m.criticalErrors === 0
      ? "Nenhum erro crítico na amostra — alinhado ao critério de sucesso."
      : `${m.criticalErrors} erro(s) crítico(s): revisar agente ou critérios antes de contratar.`,
    m.netMonthlySavings > 0
      ? `Economia líquida positiva de ${formatCurrency(m.netMonthlySavings)}/mês nas premissas atuais.`
      : "Nas premissas atuais a economia líquida não fecha — ajustar volume/preço ou baseline.",
    m.paybackDays != null
      ? `Payback estimado em ${m.paybackDays} dias com o custo do agente.`
      : "Payback indefinido enquanto a economia mensal for ≤ 0.",
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
            Resultado do teste
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
            {agent?.name ?? "Agente"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {report.id === "rep_demo" ? "Demonstração com dados fictícios" : "Resultado da sessão neste navegador"}
          </p>
        </div>
        <Badge variant={recVariant} className="capitalize text-sm">
          Recomendação: {reportDecisionLabel[report.recommendation]}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStat
          label="Acurácia"
          value={formatPercent(m.accuracy)}
          hint={`${m.casesMatched}/${m.casesTotal} corretos`}
          tone="brand"
        />
        <KpiStat
          label="Erros críticos"
          value={String(m.criticalErrors)}
          tone={m.criticalErrors > 0 ? "danger" : "success"}
          delay={0.05}
        />
        <KpiStat
          label="Economia líquida / mês"
          value={formatCurrency(m.netMonthlySavings)}
          tone="success"
          delay={0.1}
        />
        <KpiStat
          label="Tempo poupado / mês"
          value={formatMinutes(m.minutesSaved)}
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel-glass rounded-3xl p-5 lg:col-span-3"
        >
          <p className="font-display text-lg font-semibold">Custo mensal</p>
          <p className="mb-3 text-xs text-muted-foreground">
            Estimativa com base no volume mensal e nas premissas do teste
          </p>
          <dl className="mb-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3 text-sm">
            <div><dt className="text-muted-foreground">Rotina atual</dt><dd className="font-semibold">{formatCurrency(m.baselineCost)}</dd></div>
            <div><dt className="text-muted-foreground">Agente + revisão humana</dt><dd className="font-semibold">{formatCurrency(m.agentCost)}</dd></div>
          </dl>
          <div className="h-64">
            <CostCompareChart report={report} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="panel-glass rounded-3xl p-5 lg:col-span-2"
        >
          <p className="font-display text-lg font-semibold">Qualidade do trial</p>
          <p className="mb-1 text-xs text-muted-foreground">
            Distribuição dos desfechos
          </p>
          <div className="h-52">
            <CaseOutcomePie results={trial?.results ?? []} />
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.62_0.14_155)]" /> Match
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.72_0.13_75)]" /> Mismatch
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.58_0.18_25)]" /> Crítico
            </span>
          </div>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel-glass rounded-3xl p-5">
          <p className="font-display text-lg font-semibold">
            Esforço (horas / mês)
          </p>
          <p className="mb-3 text-xs text-muted-foreground">
            Tempo humano estimado na rotina
          </p>
          <div className="h-52">
            <EffortCompareChart report={report} />
          </div>
        </div>
        <div className="panel-glass rounded-3xl p-5">
          <p className="font-display text-lg font-semibold">
            Economia acumulada (6 meses)
          </p>
          <p className="mb-3 text-xs text-muted-foreground">
            Projeção linear da economia líquida mensal
          </p>
          <div className="h-52">
            <SavingsProjectionChart report={report} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="panel-glass rounded-3xl p-5 lg:col-span-2">
          <p className="font-display text-lg font-semibold">Premissas</p>
          <div className="mt-4 space-y-3 text-sm">
            <Row k="Volume mensal" v={String(report.premises.monthlyVolume)} />
            <Row
              k="Baseline"
              v={`${report.premises.baselineMinutesPerCase} min · R$ ${report.premises.baselineHourlyCost}/h`}
            />
            <Row
              k="Preço agente"
              v={`R$ ${report.premises.agentPricePerUnit.toFixed(2)}/doc`}
            />
            <Row
              k="ROI múltiplo"
              v={m.roiMultiple != null ? `${m.roiMultiple.toFixed(2)}x` : "—"}
            />
            <Row
              k="Payback"
              v={m.paybackDays != null ? `${m.paybackDays} dias` : "—"}
            />
          </div>
        </div>

        <div className="panel-glass rounded-3xl p-5 lg:col-span-3">
          <p className="font-display text-lg font-semibold">Insights do trial</p>
          <ul className="mt-4 space-y-3">
            {insights.map((text, i) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="flex gap-3 rounded-xl bg-secondary/50 px-4 py-3 text-sm leading-relaxed"
              >
                <span className="font-mono text-xs text-brand">0{i + 1}</span>
                <span>{text}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      <div className="panel-glass rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold">Narrativa</p>
            <p className="text-xs text-muted-foreground">
              IA só explica números já calculados
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={loadingNarrative}
            onClick={refreshNarrative}
          >
            {loadingNarrative ? "Gerando…" : "Atualizar resumo"}
          </Button>
        </div>
        <p className="mt-4 leading-relaxed text-foreground/90">{report.narrative}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        {report.recommendation === "hire" && (
          <Button size="lg" asChild>
            <Link href="/app/pulse/hire">Solicitar contratação</Link>
          </Button>
        )}
        <Button size="lg" variant={report.recommendation === "adjust" ? "default" : "outline"} asChild>
          <Link href="/app/pulse/discovery">Ajustar e testar novamente</Link>
        </Button>
        <Button size="lg" variant={report.recommendation === "keep" ? "default" : "ghost"} asChild>
          <Link href="/app/marketplace">Ver alternativas</Link>
        </Button>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2 last:border-0">
      <span className="text-muted-foreground">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}
