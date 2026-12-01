"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePulseStore } from "@/lib/store/pulse-store";
import { getAgent } from "@/lib/fixtures/agents";
import { KpiStat } from "@/components/charts/kpi-stat";
import { PulseCycleDiagram } from "@/components/demo/pulse-cycle-diagram";
import { formatCurrency, formatPercent, reportDecisionLabel, trialStatusLabel } from "@/lib/utils";

export default function PulseHubPage() {
  const discovery = usePulseStore((s) => s.discovery);
  const trial = usePulseStore((s) => s.trial);
  const report = usePulseStore((s) => s.report);
  const agent = discovery ? getAgent(discovery.agentId) : null;

  const cyclePhases = [
    {
      id: "discovery",
      label: "Diagnóstico",
      hint: discovery
        ? discovery.routineLabel
        : "Mapeie sua operação e priorize os gargalos",
      href: "/app/pulse/discovery",
      active: !discovery,
      done: Boolean(discovery),
    },
    {
      id: "trial",
      label: "Teste",
      hint: agent
        ? `${agent.name} · ${trial ? trialStatusLabel[trial.status] : "Pronto para testar"}`
        : "Valide um agente compatível com revisão humana",
      href: trial ? `/app/pulse/trials/${trial.id}` : "/app/pulse/discovery",
      active: Boolean(discovery && !report),
      done: Boolean(trial?.status === "completed" || report),
    },
    {
      id: "roi",
      label: "Relatório",
      hint: report
        ? reportDecisionLabel[report.recommendation]
        : "Compare esforço, qualidade e custos antes de decidir",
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
          Diagnóstico e experimentação
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Descubra onde vale automatizar, teste a oportunidade com controle e
          decida com base nos resultados.
        </p>
      </div>

      <PulseCycleDiagram phases={cyclePhases} />

      {report && (
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiStat
            label="Acurácia do teste"
            value={formatPercent(report.metrics.accuracy)}
            tone="brand"
          />
          <KpiStat
            label="Economia líquida projetada / mês"
            value={formatCurrency(report.metrics.netMonthlySavings)}
            tone={report.metrics.netMonthlySavings > 0 ? "success" : "default"}
            delay={0.05}
          />
          <KpiStat
            label="Recomendação"
            value={reportDecisionLabel[report.recommendation]}
            delay={0.1}
          />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            status: discovery ? "pronto" : "pendente",
            variant: discovery ? ("success" as const) : ("outline" as const),
            title: "Diagnóstico",
            body: discovery
              ? discovery.routineLabel
              : "Revise a operação antes de selecionar um agente",
            href: "/app/pulse/discovery",
            cta: discovery ? "Revisar" : "Iniciar",
            primary: !discovery,
          },
          {
            status: trial ? trialStatusLabel[trial.status] : "pendente",
            variant: trial ? ("warning" as const) : ("outline" as const),
            title: "Teste supervisionado",
            body: agent ? agent.name : "A oportunidade aprovada define os agentes compatíveis",
            href: trial ? `/app/pulse/trials/${trial.id}` : "#",
            cta: "Abrir teste",
            primary: false,
            disabled: !trial,
          },
          {
            status: report ? reportDecisionLabel[report.recommendation] : "pendente",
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
            {item.disabled ? (
              <Button type="button" className="mt-5" variant="outline" disabled>{item.cta}</Button>
            ) : (
              <Button asChild className="mt-5" variant={item.primary ? "default" : "outline"}>
                <Link href={item.href}>{item.cta}</Link>
              </Button>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
