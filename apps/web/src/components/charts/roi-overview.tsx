"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART, tooltipStyle } from "@/components/charts/chart-theme";
import { formatCurrency } from "@/lib/utils";
import type { PulseReport, TrialCaseResult } from "@/lib/types";

export function CostCompareChart({ report }: { report: PulseReport }) {
  const data = [
    {
      name: "Rotina atual",
      custo: Math.round(report.metrics.baselineCost),
    },
    {
      name: "Operação assistida",
      custo: Math.round(report.metrics.agentCost),
    },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barSize={48}>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: CHART.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: CHART.muted, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `R$${Math.round(Number(v) / 1000)}k`}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value) => formatCurrency(Number(value ?? 0))}
        />
        <Bar dataKey="custo" radius={[10, 10, 4, 4]}>
          <Cell fill={CHART.baseline} />
          <Cell fill={CHART.brand} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SavingsProjectionChart({ report }: { report: PulseReport }) {
  const { initialInvestment, netMonthlySavings } = report.metrics;
  const data = Array.from({ length: 7 }, (_, i) => ({
    mes: `M${i}`,
    acumulado: Math.round(netMonthlySavings * i - initialInvestment),
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="savingsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.brand} stopOpacity={0.35} />
            <stop offset="100%" stopColor={CHART.brand} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" vertical={false} />
        <XAxis dataKey="mes" tick={{ fill: CHART.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: CHART.muted, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `R$${Math.round(Number(v) / 1000)}k`}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value) => formatCurrency(Number(value ?? 0))}
        />
        <Area
          type="monotone"
          dataKey="acumulado"
          stroke={CHART.brand}
          strokeWidth={2.5}
          fill="url(#savingsFill)"
          name="Saldo acumulado"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CaseOutcomePie({ results }: { results: TrialCaseResult[] }) {
  const matched = results.filter((r) => r.matched && !r.criticalError).length;
  const mismatch = results.filter((r) => !r.matched && !r.criticalError).length;
  const critical = results.filter((r) => r.criticalError).length;
  const data = [
    { name: "Match", value: matched, color: CHART.success },
    { name: "Mismatch", value: mismatch, color: CHART.warning },
    { name: "Crítico", value: critical, color: CHART.danger },
  ].filter((d) => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="58%"
          outerRadius="82%"
          paddingAngle={3}
          stroke="none"
        >
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function EffortCompareChart({ report }: { report: PulseReport }) {
  const data = [
    {
      name: "Baseline",
      horas: Math.round(report.metrics.baselineMinutesTotal / 60),
    },
    {
      name: "Com agente",
      horas: Math.round(report.metrics.agentMinutesTotal / 60),
    },
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" barSize={22}>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" horizontal={false} />
        <XAxis type="number" tick={{ fill: CHART.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="name"
          width={88}
          tick={{ fill: CHART.muted, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value) => [`${value} h/mês`, "Esforço"]}
        />
        <Bar dataKey="horas" radius={[0, 8, 8, 0]}>
          <Cell fill={CHART.baseline} />
          <Cell fill={CHART.success} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
