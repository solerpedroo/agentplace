"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATALOG_AGENTS } from "@/lib/fixtures/agents";
import { CHART, tooltipStyle } from "@/components/charts/chart-theme";

export function AgentCompareChart({ agentIds }: { agentIds?: string[] } = {}) {
  const list = agentIds?.length
    ? CATALOG_AGENTS.filter((agent) => agentIds.includes(agent.id))
    : CATALOG_AGENTS;
  const data = list.map((a) => ({
    name: a.name.split(" ")[0],
    acuracia: Math.round(a.accuracyClaim * 100),
    preco: Math.round(a.pricePerUnit * 100),
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barGap={6}>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="4 6" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: CHART.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: CHART.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="acuracia" name="Acurácia %" fill={CHART.brand} radius={[6, 6, 0, 0]} />
        <Bar dataKey="preco" name="Preço (¢)" fill={CHART.brandSoft} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
