"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePulseStore } from "@/lib/store/pulse-store";
import { getAgent } from "@/lib/fixtures/agents";
import { KpiStat } from "@/components/charts/kpi-stat";
import { PulseCycleDiagram } from "@/components/demo/pulse-cycle-diagram";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function PulseHubPage() {
  const discovery = usePulseStore((s) => s.discovery);
  const trial = usePulseStore((s) => s.trial);
  const report = usePulseStore((s) => s.report);
  const agent = discovery ? getAgent(discovery.agentId) : null;

  const cyclePhases = [
    {
      id: "discovery",
      label: "Discovery",
      hint: discovery
        ? discovery.routineLabel
        : "Defina rotina, amostra e critérios de sucesso",
      href: "/app/pulse/discovery",
      active: !discovery,
      done: Boolean(discovery),
    },
    {
      id: "trial",
      label: "Trial",
      hint: agent
        ? `${agent.name} · ${trial?.status?.replace("_", " ") ?? "pronto para rodar"}`
        : "Testar agente na amostra com revisão humana",
      href: trial ? `/app/pulse/trials/${trial.id}` : "/app/pulse/discovery",
      active: Boolean(discovery && !report),
      done: Boolean(trial?.status === "completed" || report),
    },
    {
      id: "roi",
      label: "ROI",
      hint: report
        ? `Recomendação: ${report.recommendation}`
        : "Ver relatório com custo, economia e decisão",
      href: report ? `/app/pulse/reports/${report.id}` : "/demo",
      active: Boolean(report),
      done: Boolean(report),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
          Pulse
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
          Hub do ciclo operacional
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Discovery congela critérios. Trial gera evidência. Relatório decide —
          com analytics na ponta.
        </p>
      </div>

      <PulseCycleDiagram phases={cyclePhases} />

      {report && (
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiStat
            label="Acurácia do trial"
            value={formatPercent(report.metrics.accuracy)}
            tone="brand"
          />
          <KpiStat
            label="Economia / mês"
            value={formatCurrency(report.metrics.netMonthlySavings)}
            tone="success"
            delay={0.05}
          />
          <KpiStat
            label="Recomendação"
            value={report.recommendation}
            delay={0.1}
          />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            status: discovery ? "pronto" : "pendente",
            variant: discovery ? ("success" as const) : ("outline" as const),
            title: "Discovery",
            body: discovery
              ? discovery.routineLabel
              : "Defina rotina, amostra e critérios",
            href: "/app/pulse/discovery",
            cta: discovery ? "Revisar" : "Iniciar",
            primary: !discovery,
          },
          {
            status: trial?.status ?? "pendente",
            variant: trial ? ("warning" as const) : ("outline" as const),
            title: "Trial",
            body: agent ? agent.name : "Selecione um agente no Discovery",
            href: trial ? `/app/pulse/trials/${trial.id}` : "#",
            cta: "Testar agente",
            primary: false,
            disabled: !trial,
          },
          {
            status: report ? report.recommendation : "pendente",
            variant: report ? ("success" as const) : ("outline" as const),
            title: "Relatório",
            body: "ROI e recomendação com premissas explícitas",
            href: report ? `/app/pulse/reports/${report.id}` : "#",
            cta: "Ver relatório",
            primary: !!report,
            disabled: !report,
          },
        ].map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.06 }}
            className="panel-glass flex flex-col rounded-3xl p-6"
          >
            <Badge variant={item.variant} className="w-fit capitalize">
              {item.status}
            </Badge>
            <p className="mt-4 font-display text-xl font-semibold">{item.title}</p>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{item.body}</p>
            <Button
              asChild
              className="mt-5"
              variant={item.primary ? "default" : "outline"}
              disabled={item.disabled}
            >
              <Link
                href={item.href}
                className={item.disabled ? "pointer-events-none opacity-50" : undefined}
              >
                {item.cta}
              </Link>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
